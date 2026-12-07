"use client";

import { useEffect, useMemo, useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import PromptModal from "@/components/ui/PromptModal";
import { formatBytes, formatDate } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  deleteObject,
  renameObject,
  setCurrentPath,
  setSearch,
  setSelectedObject,
  setViewMode,
  StorageObject,
} from "@/store/storageSlice";

const IMAGE_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
]);

function isImageFile(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return IMAGE_EXTENSIONS.has(ext);
}

function getFileExtension(name: string): string {
  if (name.endsWith("/")) return "DIR";
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop()!.toUpperCase().slice(0, 5) : "FILE";
}

function FolderIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`shrink-0 text-amber-500 dark:text-amber-400 ${className}`}
      aria-hidden="true"
    >
      <path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
    </svg>
  );
}

function FileIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`shrink-0 text-zinc-400 dark:text-zinc-500 ${className}`}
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

export default function ObjectsTable() {
  const dispatch = useAppDispatch();
  const {
    selectedBucket,
    selectedObject,
    objects,
    search,
    currentPath,
    viewMode,
    loadingObjects,
  } = useAppSelector((state) => state.storage);
  const [mounted, setMounted] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    name: string;
    isFolder: boolean;
  } | null>(null);
  const [renameTarget, setRenameTarget] = useState<{
    name: string;
    displayName: string;
    isFolder: boolean;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBucket = mounted ? selectedBucket : "";
  const activeView = mounted ? viewMode : "list";

  const filteredObjects = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (q) {
      return objects
        .filter((obj) => obj.name.toLowerCase().includes(q))
        .map((obj) => ({
          ...obj,
          displayName: obj.name,
          isFolder: obj.name.endsWith("/"),
        }));
    }

    const folderMap = new Map<
      string,
      StorageObject & { isFolder: boolean; displayName: string }
    >();
    const files: Array<
      StorageObject & { isFolder: boolean; displayName: string }
    > = [];

    for (const obj of objects) {
      if (currentPath && !obj.name.startsWith(currentPath)) continue;
      const relative = obj.name.slice(currentPath.length);
      if (!relative) continue;

      const slashIdx = relative.indexOf("/");
      if (slashIdx !== -1) {
        const folderSegment = relative.slice(0, slashIdx);
        const folderPath = `${currentPath}${folderSegment}/`;
        if (!folderMap.has(folderPath)) {
          folderMap.set(folderPath, {
            name: folderPath,
            displayName: `${folderSegment}/`,
            size: 0,
            timeModified: obj.timeModified,
            md5: null,
            isFolder: true,
          });
        }
      } else {
        files.push({
          ...obj,
          displayName: relative,
          isFolder: false,
        });
      }
    }

    return [...Array.from(folderMap.values()), ...files];
  }, [objects, search, currentPath]);

  const breadcrumbs = useMemo(() => {
    if (!currentPath) return [];
    const parts = currentPath.split("/").filter(Boolean);
    return parts.map((part, idx) => ({
      label: part,
      path: `${parts.slice(0, idx + 1).join("/")}/`,
    }));
  }, [currentPath]);

  const handleConfirmDelete = async () => {
    if (!selectedBucket || !deleteTarget) return;
    setActionLoading(true);
    await dispatch(
      deleteObject({ bucket: selectedBucket, objectName: deleteTarget.name })
    );
    setActionLoading(false);
    setDeleteTarget(null);
  };

  const handleConfirmRename = async (input: string) => {
    if (!selectedBucket || !renameTarget) return;
    const cleanDisplay = renameTarget.isFolder
      ? renameTarget.displayName.replace(/\/$/, "")
      : renameTarget.displayName;
    const trimmed = input.trim().replace(/^\/+|\/+$/g, "");
    if (!trimmed || trimmed === cleanDisplay) {
      setRenameTarget(null);
      return;
    }

    const newName = renameTarget.isFolder
      ? `${currentPath}${trimmed}/`
      : `${currentPath}${trimmed}`;

    setActionLoading(true);
    await dispatch(
      renameObject({
        bucket: selectedBucket,
        sourceName: renameTarget.name,
        newName,
      })
    );
    setActionLoading(false);
    setRenameTarget(null);
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Objects ({filteredObjects.length})
          </h2>
          {currentPath && (
            <nav
              aria-label="Folder breadcrumbs"
              className="flex flex-wrap items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400"
            >
              <span>•</span>
              <button
                type="button"
                onClick={() => dispatch(setCurrentPath(""))}
                className="font-medium text-zinc-700 hover:underline dark:text-zinc-200"
              >
                Root
              </button>
              {breadcrumbs.map((crumb) => (
                <span key={crumb.path} className="flex items-center gap-1">
                  <span>/</span>
                  <button
                    type="button"
                    onClick={() => dispatch(setCurrentPath(crumb.path))}
                    className="font-medium text-zinc-700 hover:underline dark:text-zinc-200"
                  >
                    {crumb.label}
                  </button>
                </span>
              ))}
            </nav>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="View mode"
            className="inline-flex h-9 rounded-lg border border-zinc-300 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <button
              type="button"
              onClick={() => dispatch(setViewMode("list"))}
              className={`rounded-md px-3 text-xs font-medium transition ${
                activeView === "list"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => dispatch(setViewMode("thumb"))}
              className={`rounded-md px-3 text-xs font-medium transition ${
                activeView === "thumb"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              Thumb
            </button>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => dispatch(setSearch(e.target.value))}
            placeholder="Filter by file name..."
            className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {activeView === "list" ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">Last Modified</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {loadingObjects ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400"
                  >
                    Loading objects...
                  </td>
                </tr>
              ) : filteredObjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400"
                  >
                    {displayBucket
                      ? "No objects found in this bucket."
                      : "Select a bucket to view objects."}
                  </td>
                </tr>
              ) : (
                filteredObjects.map((obj) => {
                  const downloadHref = `/api/objects/download?${new URLSearchParams({
                    bucket: selectedBucket,
                    name: obj.name,
                  }).toString()}`;

                  const isSelected =
                    !obj.isFolder && selectedObject?.name === obj.name;

                  return (
                    <tr
                      key={obj.name}
                      onClick={() => {
                        if (!obj.isFolder) {
                          dispatch(setSelectedObject(obj));
                        }
                      }}
                      onDoubleClick={() => {
                        if (obj.isFolder) {
                          dispatch(setCurrentPath(obj.name));
                        }
                      }}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "bg-indigo-50/70 dark:bg-indigo-950/30"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
                      } ${obj.isFolder ? "select-none" : ""}`}
                      title={obj.isFolder ? "Double-click to open folder" : "Click to view details"}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-zinc-900 dark:text-zinc-100">
                        <div className="flex items-center gap-2">
                          {obj.isFolder ? <FolderIcon /> : <FileIcon />}
                          <span className={obj.isFolder ? "font-semibold" : ""}>
                            {obj.isFolder
                              ? obj.displayName.replace(/\/$/, "")
                              : obj.displayName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {obj.isFolder ? "—" : formatBytes(obj.size)}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {formatDate(obj.timeModified)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {!obj.isFolder && (
                            <a
                              href={downloadHref}
                              className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                              Download
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenameTarget({
                                name: obj.name,
                                displayName: obj.displayName,
                                isFolder: obj.isFolder,
                              });
                            }}
                            className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget({
                                name: obj.name,
                                isFolder: obj.isFolder,
                              });
                            }}
                            className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : loadingObjects ? (
        <div className="rounded-xl border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          Loading objects...
        </div>
      ) : filteredObjects.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          {displayBucket
            ? "No objects found in this bucket."
            : "Select a bucket to view objects."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredObjects.map((obj) => {
            const downloadHref = `/api/objects/download?${new URLSearchParams({
              bucket: selectedBucket,
              name: obj.name,
            }).toString()}`;
            const isImage = isImageFile(obj.name);
            const badge = getFileExtension(obj.name);

            const isSelected =
              !obj.isFolder && selectedObject?.name === obj.name;

            return (
              <div
                key={obj.name}
                onClick={() => {
                  if (!obj.isFolder) {
                    dispatch(setSelectedObject(obj));
                  }
                }}
                onDoubleClick={() => {
                  if (obj.isFolder) {
                    dispatch(setCurrentPath(obj.name));
                  }
                }}
                title={obj.isFolder ? "Double-click to open folder" : "Click to view details"}
                className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border bg-white transition dark:bg-zinc-950 ${
                  isSelected
                    ? "border-indigo-500 ring-1 ring-indigo-500 dark:border-indigo-400 dark:ring-indigo-400"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                } ${obj.isFolder ? "select-none" : ""}`}
              >
                <div
                  className={`flex h-36 items-center justify-center overflow-hidden border-b border-zinc-100 dark:border-zinc-800 ${
                    obj.isFolder
                      ? "bg-amber-50/60 dark:bg-amber-950/20"
                      : "bg-zinc-50 dark:bg-zinc-900/50"
                  }`}
                >
                  {obj.isFolder ? (
                    <FolderIcon className="h-14 w-14" />
                  ) : isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={downloadHref}
                      alt={obj.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                      {badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                  <div>
                    <p
                      className="truncate font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100"
                      title={obj.name}
                    >
                      {obj.isFolder
                        ? obj.displayName.replace(/\/$/, "")
                        : obj.displayName}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {obj.isFolder ? "Folder" : formatBytes(obj.size)} •{" "}
                      {formatDate(obj.timeModified)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!obj.isFolder && (
                      <a
                        href={downloadHref}
                        className="flex-1 rounded-md border border-zinc-300 py-1.5 text-center text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        Download
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRenameTarget({
                          name: obj.name,
                          displayName: obj.displayName,
                          isFolder: obj.isFolder,
                        });
                      }}
                      className="flex-1 rounded-md border border-zinc-300 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget({
                          name: obj.name,
                          isFolder: obj.isFolder,
                        });
                      }}
                      className="flex-1 rounded-md border border-red-200 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.isFolder ? "Delete Folder" : "Delete File"}
        message={
          deleteTarget?.isFolder
            ? `Are you sure you want to delete folder "${deleteTarget.name}" and all its contents from ${selectedBucket}?`
            : `Are you sure you want to delete "${deleteTarget?.name}" from ${selectedBucket}?`
        }
        confirmLabel="Delete"
        variant="danger"
        loading={actionLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />

      <PromptModal
        open={Boolean(renameTarget)}
        title={renameTarget?.isFolder ? "Rename Folder" : "Rename File"}
        label={renameTarget ? `Current: ${renameTarget.name}` : undefined}
        initialValue={
          renameTarget
            ? renameTarget.isFolder
              ? renameTarget.displayName.replace(/\/$/, "")
              : renameTarget.displayName
            : ""
        }
        confirmLabel="Rename"
        loading={actionLoading}
        onSubmit={handleConfirmRename}
        onClose={() => setRenameTarget(null)}
      />
    </section>
  );
}
