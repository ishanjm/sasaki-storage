"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCurrentPath } from "@/store/storageSlice";

interface TreeNode {
  name: string;
  path: string;
  children: TreeNode[];
}

function buildTree(objectNames: string[]): TreeNode[] {
  interface InternalNode {
    name: string;
    path: string;
    childrenMap: Map<string, InternalNode>;
  }

  const rootMap = new Map<string, InternalNode>();

  for (const fullName of objectNames) {
    const slashIdx = fullName.lastIndexOf("/");
    if (slashIdx === -1) continue;
    const parts = fullName.slice(0, slashIdx).split("/").filter(Boolean);

    let level = rootMap;
    let accumulated = "";

    for (const part of parts) {
      accumulated += `${part}/`;
      let node = level.get(part);
      if (!node) {
        node = { name: part, path: accumulated, childrenMap: new Map() };
        level.set(part, node);
      }
      level = node.childrenMap;
    }
  }

  const toArray = (map: Map<string, InternalNode>): TreeNode[] =>
    Array.from(map.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((n) => ({
        name: n.name,
        path: n.path,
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

function TreeBranch({
  node,
  currentPath,
  expanded,
  onToggle,
  onSelect,
}: {
  node: TreeNode;
  currentPath: string;
  expanded: Set<string>;
  onToggle: (path: string) => void;
  onSelect: (path: string) => void;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expanded.has(node.path);
  const isSelected = currentPath === node.path;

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
          onClick={() => onSelect(node.path)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          title={node.path}
        >
          <FolderIcon open={isExpanded || isSelected} />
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
              onSelect={onSelect}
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

  // Auto-expand ancestor folders along currentPath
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
          Folder Tree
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
                  onSelect={(path) => {
                    dispatch(setCurrentPath(path));
                    setExpanded((prev) => new Set(prev).add(path));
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
