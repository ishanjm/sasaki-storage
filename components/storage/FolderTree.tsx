"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCurrentPath, setSelectedObject } from "@/store/storageSlice";

interface TreeNode {
  name: string;
  path: string;
  parentPath: string;
  isFolder: boolean;
  children: TreeNode[];
}

function buildTree(objectNames: string[]): TreeNode[] {
  interface InternalNode {
    name: string;
    path: string;
    parentPath: string;
    isFolder: boolean;
    childrenMap: Map<string, InternalNode>;
  }

  const rootMap = new Map<string, InternalNode>();

  for (const fullName of objectNames) {
    const isTrailingSlash = fullName.endsWith("/");
    const parts = fullName.split("/").filter(Boolean);
    if (parts.length === 0) continue;

    let level = rootMap;
    let accumulated = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      const isFolder = !isLast || isTrailingSlash;
      const parentPath = accumulated;
      accumulated += isFolder ? `${part}/` : part;

      const key = `${isFolder ? "d:" : "f:"}${part}`;
      let node = level.get(key);
      if (!node) {
        node = {
          name: part,
          path: accumulated,
          parentPath,
          isFolder,
          childrenMap: new Map(),
        };
        level.set(key, node);
      }
      level = node.childrenMap;
    }
  }

  const toArray = (map: Map<string, InternalNode>): TreeNode[] =>
    Array.from(map.values())
      .sort((a, b) => {
        if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((n) => ({
        name: n.name,
        path: n.path,
        parentPath: n.parentPath,
        isFolder: n.isFolder,
        children: toArray(n.childrenMap),
      }));

  return toArray(rootMap);
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400"
      aria-hidden="true"
    >
      {open ? (
        <path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v1H3.5a1.5 1.5 0 00-1.42 1.03L2 10.5V6zm1.5 4h14.75a1 1 0 01.96 1.27l-1.5 5A1 1 0 0116.75 17H3.25a1 1 0 01-.96-1.27l1.21-4.03A1.5 1.5 0 013.5 10z" />
      ) : (
        <path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
      )}
    </svg>
  );
}

function FileIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function TreeBranch({
  node,
  currentPath,
  expanded,
  onToggle,
  onSelectFolder,
  onSelectFile,
}: {
  node: TreeNode;
  currentPath: string;
  expanded: Set<string>;
  onToggle: (path: string) => void;
  onSelectFolder: (path: string) => void;
  onSelectFile: (parentPath: string, filePath: string) => void;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expanded.has(node.path);
  const isSelected = node.isFolder && currentPath === node.path;

  return (
    <li className="relative">
      <div
        className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition ${
          isSelected
            ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
        }`}
      >
        <button
          type="button"
          onClick={() => hasChildren && onToggle(node.path)}
          aria-label={
            hasChildren
              ? isExpanded
                ? `Collapse ${node.name}`
                : `Expand ${node.name}`
              : undefined
          }
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] ${
            hasChildren
              ? "opacity-75 hover:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          {isExpanded ? "▾" : "▸"}
        </button>

        <button
          type="button"
          onClick={() =>
            node.isFolder
              ? onSelectFolder(node.path)
              : onSelectFile(node.parentPath, node.path)
          }
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          title={node.path}
        >
          {node.isFolder ? (
            <FolderIcon open={isExpanded || isSelected} />
          ) : (
            <FileIcon />
          )}
          <span className="truncate font-mono">{node.name}</span>
        </button>
      </div>

      {hasChildren && isExpanded && (
        <ul className="ml-3.5 mt-0.5 flex flex-col gap-0.5 border-l border-zinc-200 pl-2.5 dark:border-zinc-800">
          {node.children.map((child) => (
            <TreeBranch
              key={child.path}
              node={child}
              currentPath={currentPath}
              expanded={expanded}
              onToggle={onToggle}
              onSelectFolder={onSelectFolder}
              onSelectFile={onSelectFile}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function FolderTree() {
  const dispatch = useAppDispatch();
  const { objects, currentPath } = useAppSelector((state) => state.storage);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const tree = useMemo(
    () => buildTree(objects.map((o) => o.name)),
    [objects]
  );

  useEffect(() => {
    if (!currentPath) return;
    const parts = currentPath.split("/").filter(Boolean);
    setExpanded((prev) => {
      const next = new Set(prev);
      let acc = "";
      for (const part of parts) {
        acc += `${part}/`;
        next.add(acc);
      }
      return next;
    });
  }, [currentPath]);

  const handleToggle = (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  return (
    <aside className="w-full shrink-0 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950 lg:w-64">
      <div className="mb-2 flex items-center justify-between px-2">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Explorer
        </h2>
      </div>

      <ul className="flex flex-col gap-0.5">
        <li>
          <button
            type="button"
            onClick={() => dispatch(setCurrentPath(""))}
            className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium transition ${
              currentPath === ""
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
            }`}
          >
            <FolderIcon open={currentPath === ""} />
            <span>/ (Root)</span>
          </button>

          {tree.length > 0 && (
            <ul className="ml-3.5 mt-0.5 flex flex-col gap-0.5 border-l border-zinc-200 pl-2.5 dark:border-zinc-800">
              {tree.map((node) => (
                <TreeBranch
                  key={node.path}
                  node={node}
                  currentPath={currentPath}
                  expanded={expanded}
                  onToggle={handleToggle}
                  onSelectFolder={(path) => {
                    dispatch(setCurrentPath(path));
                    setExpanded((prev) => new Set(prev).add(path));
                  }}
                  onSelectFile={(parentPath, filePath) => {
                    dispatch(setCurrentPath(parentPath));
                    const found = objects.find((o) => o.name === filePath) || null;
                    dispatch(setSelectedObject(found));
                  }}
                />
              ))}
            </ul>
          )}
        </li>
      </ul>
    </aside>
  );
}
