"use client";

import { useEffect, useMemo, useState } from "react";
import { formatBytes, formatDate } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { deleteObject, setSearch } from "@/store/storageSlice";

export default function ObjectsTable() {
  const dispatch = useAppDispatch();
  const { selectedBucket, objects, search, loadingObjects } = useAppSelector(
    (state) => state.storage
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBucket = mounted ? selectedBucket : "";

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
        <input
          type="search"
          value={search}
          onChange={(e) => dispatch(setSearch(e.target.value))}
          placeholder="Filter by file name..."
          className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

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
    </section>
  );
}
