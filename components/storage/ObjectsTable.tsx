"use client";

import { useEffect, useMemo, useState } from "react";
import { formatBytes, formatDate } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { deleteObject, setSearch, setViewMode } from "@/store/storageSlice";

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

export default function ObjectsTable() {
  const dispatch = useAppDispatch();
  const { selectedBucket, objects, search, viewMode, loadingObjects } =
    useAppSelector((state) => state.storage);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBucket = mounted ? selectedBucket : "";
  const activeView = mounted ? viewMode : "list";

  const filteredObjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return objects;
    return objects.filter((obj) => obj.name.toLowerCase().includes(q));
  }, [objects, search]);

  const handleDelete = async (objectName: string) => {
    if (!selectedBucket) return;
    if (!window.confirm(`Delete "${objectName}" from ${selectedBucket}?`)) {
      return;
    }
    await dispatch(deleteObject({ bucket: selectedBucket, objectName }));
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Objects ({filteredObjects.length})
        </h2>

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

                  return (
                    <tr
                      key={obj.name}
                      className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-zinc-900 dark:text-zinc-100">
                        {obj.name}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {formatBytes(obj.size)}
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {formatDate(obj.timeModified)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={downloadHref}
                            className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                          >
                            Download
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(obj.name)}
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

            return (
              <div
                key={obj.name}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex h-36 items-center justify-center overflow-hidden border-b border-zinc-100 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                  {isImage ? (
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
                      {obj.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatBytes(obj.size)} • {formatDate(obj.timeModified)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={downloadHref}
                      className="flex-1 rounded-md border border-zinc-300 py-1.5 text-center text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Download
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(obj.name)}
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
    </section>
  );
}
