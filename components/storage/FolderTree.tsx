"use client";

import { useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCurrentPath } from "@/store/storageSlice";

interface TreeNode {
  name: string;
  path: string;
  children: TreeNode[];
}

function buildFolderTree(objectNames: string[]): TreeNode[] {
  const root: Record<string, TreeNode> = {};

  for (const fullName of objectNames) {
    const slashIdx = fullName.lastIndexOf("/");
    if (slashIdx === -1) continue;
    const folderOnly = fullName.slice(0, slashIdx);
    const parts = folderOnly.split("/").filter(Boolean);

    let currentLevel = root;
    let accumulated = "";

    for (const part of parts) {
      accumulated += `${part}/`;
      if (!currentLevel[part]) {
        currentLevel[part] = {
          name: part,
          path: accumulated,
          children: [],
        };
      }
      const nextLevel: Record<string, TreeNode> = {};
      for (const child of currentLevel[part].children) {
        nextLevel[child.name] = child;
      }
      currentLevel = new Proxy(nextLevel, {
        set(target, prop: string, value: TreeNode) {
          target[prop] = value;
          const parent = Object.values(root).length ? undefined : undefined;
          void parent;
          return true;
        },
      });
    }
  }

  return Object.values(root);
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

void buildFolderTree;

function TreeBranch({
  node,
  currentPath,
  expanded,
  onToggle,
  onSelect,
  depth = 0,
}: {
  node: TreeNode;
  currentPath: string;
  expanded: Set<string>;
  onToggle: (path: string) => void;
  onSelect: (path: string) => void;
  depth?: number;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expanded.has(node.path);
  const isSelected = currentPath === node.path;

  return (
    <li>
      <div
        className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition ${
          isSelected
            ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
        }`}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(node.path)}
            aria-label={isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] opacity-70 hover:opacity-100"
          >
            {isExpanded ? "▾" : "▸"}
          </button>
        ) : (
          <span className="inline-block w-4 shrink-0" />
        )}

        <button
          type="button"
          onClick={() => onSelect(node.path)}
          className="flex-1 truncate text-left font-mono"
          title={node.path}
        >
          {node.name}
        </button>
      </div>

      {hasChildren && isExpanded && (
        <ul className="mt-0.5 flex flex-col gap-0.5">
          {node.children.map((child) => (
            <TreeBranch
              key={child.path}
              node={child}
              currentPath={currentPath}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
              depth={depth + 1}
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
      <h2 className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Folders
      </h2>

      <ul className="flex flex-col gap-0.5">
        <li>
          <button
            type="button"
            onClick={() => dispatch(setCurrentPath(""))}
            className={`w-full rounded-md px-2 py-1.5 text-left text-xs font-medium transition ${
              currentPath === ""
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
            }`}
          >
            / (Root)
          </button>
        </li>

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
    </aside>
  );
}
