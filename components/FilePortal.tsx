"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface BucketItem {
  name: string;
  timeCreated?: string;
}

interface StorageObject {
  name: string;
  size: number;
  timeModified: string | null;
  md5: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function FilePortal() {
  const [buckets, setBuckets] = useState<BucketItem[]>([]);
  const [selectedBucket, setSelectedBucket] = useState<string>("");
  const [namespace, setNamespace] = useState<string>("");
  const [objects, setObjects] = useState<StorageObject[]>([]);
  const [search, setSearch] = useState<string>("");
  const [prefix, setPrefix] = useState<string>("");
  const [newFolderName, setNewFolderName] = useState<string>("");
  const [creatingFolder, setCreatingFolder] = useState<boolean>(false);
  const [loadingBuckets, setLoadingBuckets] = useState<boolean>(true);
  const [loadingObjects, setLoadingObjects] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadBuckets = useCallback(async () => {
    setLoadingBuckets(true);
    setError(null);
    try {
      const res = await fetch("/api/buckets");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load buckets");
      }
      setNamespace(data.namespace || "");
      setBuckets(data.buckets || []);
      const initial =
        data.defaultBucket ||
        (data.buckets && data.buckets.length > 0 ? data.buckets[0].name : "");
      setSelectedBucket((prev) => prev || initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load buckets");
    } finally {
      setLoadingBuckets(false);
    }
  }, []);

  const loadObjects = useCallback(async (bucket: string) => {
    if (!bucket) {
      setObjects([]);
      return;
    }
    setLoadingObjects(true);
    setError(null);
    try {
      const params = new URLSearchParams({ bucket });
      const res = await fetch(`/api/objects?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load objects");
      }
      setObjects(data.objects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load objects");
    } finally {
      setLoadingObjects(false);
    }
  }, []);

  useEffect(() => {
    loadBuckets();
  }, [loadBuckets]);

  useEffect(() => {
    if (selectedBucket) {
      loadObjects(selectedBucket);
    }
  }, [selectedBucket, loadObjects]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedBucket) return;
    setUploading(true);
    setError(null);
    setStatusMessage(null);

    try {
      const cleanPrefix = prefix.trim().replace(/^\/+|\/+$/g, "");
      for (const file of Array.from(files)) {
        const objectName = cleanPrefix ? `${cleanPrefix}/${file.name}` : file.name;
        const formData = new FormData();
        formData.append("file", file);
        formData.append("bucket", selectedBucket);
        formData.append("name", objectName);

        const res = await fetch("/api/objects", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
      }
      setStatusMessage(
        `Uploaded ${files.length} file${files.length > 1 ? "s" : ""} to ${selectedBucket}.`
      );
      await loadObjects(selectedBucket);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleCreateFolder = async () => {
    const clean = newFolderName.trim().replace(/^\/+|\/+$/g, "");
    if (!clean || !selectedBucket) return;
    setCreatingFolder(true);
    setError(null);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/objects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bucket: selectedBucket,
          folderName: clean,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create folder");
      }
      setNewFolderName("");
      setStatusMessage(`Created folder "${data.name}".`);
      await loadObjects(selectedBucket);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create folder");
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleDelete = async (objectName: string) => {
    if (!selectedBucket) return;
    if (!window.confirm(`Delete "${objectName}" from ${selectedBucket}?`)) {
      return;
    }
    setError(null);
    setStatusMessage(null);
    try {
      const params = new URLSearchParams({
        bucket: selectedBucket,
        name: objectName,
      });
      const res = await fetch(`/api/objects?${params.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete object");
      }
      setStatusMessage(`Deleted "${objectName}".`);
      await loadObjects(selectedBucket);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const filteredObjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return objects;
    return objects.filter((obj) => obj.name.toLowerCase().includes(q));
  }, [objects, search]);

  const storageStats = useMemo(() => {
    const totalBytes = objects.reduce((sum, obj) => sum + (obj.size || 0), 0);
    let largest: StorageObject | null = null;
    let latestTime: number | null = null;

    for (const obj of objects) {
      if (!largest || obj.size > largest.size) {
        largest = obj;
      }
      if (obj.timeModified) {
        const ts = new Date(obj.timeModified).getTime();
        if (!Number.isNaN(ts) && (latestTime === null || ts > latestTime)) {
          latestTime = ts;
        }
      }
    }

    const topObjects = [...objects]
      .sort((a, b) => b.size - a.size)
      .slice(0, 6);

    return {
      totalBytes,
      count: objects.length,
      avgBytes: objects.length > 0 ? Math.round(totalBytes / objects.length) : 0,
      largest,
      latestModified: latestTime ? new Date(latestTime).toISOString() : null,
      topObjects,
    };
  }, [objects]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <header className="flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            SASAKI Storage
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {namespace ? `Namespace: ${namespace}` : "File management portal"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select bucket"
            value={selectedBucket}
            onChange={(e) => setSelectedBucket(e.target.value)}
            disabled={loadingBuckets || buckets.length === 0}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {buckets.length === 0 ? (
              <option value="">
                {loadingBuckets ? "Loading buckets..." : "No buckets found"}
              </option>
            ) : (
              buckets.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={() => (selectedBucket ? loadObjects(selectedBucket) : loadBuckets())}
            disabled={loadingObjects || loadingBuckets}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {loadingObjects ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
          {statusMessage}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Storage Used
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {formatBytes(storageStats.totalBytes)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Avg {formatBytes(storageStats.avgBytes)} / object
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Objects
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {storageStats.count}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            In {selectedBucket || "selected bucket"}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Largest Object
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {storageStats.largest ? formatBytes(storageStats.largest.size) : "—"}
          </p>
          <p
            className="mt-1 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400"
            title={storageStats.largest?.name || ""}
          >
            {storageStats.largest ? storageStats.largest.name : "No objects"}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Last Updated
          </p>
          <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {formatDate(storageStats.latestModified)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Most recent object change
          </p>
        </div>
      </section>

      {(() => {
        const quotaGb = Number(process.env.NEXT_PUBLIC_OCI_FREE_QUOTA_GB) || 20;
        const quotaBytes = quotaGb * 1024 * 1024 * 1024;
        const usedBytes = storageStats.totalBytes;
        const remainingBytes = Math.max(0, quotaBytes - usedBytes);
        const usedPct = Math.min(100, (usedBytes / quotaBytes) * 100);
        const remainingPct = Math.max(0, 100 - usedPct);

        return (
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Free Tier Storage Quota ({quotaGb} GB)
              </h2>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {formatBytes(usedBytes)} used of {quotaGb} GB ({usedPct.toFixed(2)}%)
              </span>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full bg-zinc-900 transition-all dark:bg-zinc-100"
                style={{ width: `${usedPct > 0 ? Math.max(1, usedPct) : 0}%` }}
                title={`Used: ${formatBytes(usedBytes)}`}
              />
              <div
                className="h-full bg-emerald-500/80 transition-all dark:bg-emerald-400/70"
                style={{ width: `${remainingPct}%` }}
                title={`Remaining Free: ${formatBytes(remainingBytes)}`}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                <span>
                  Used: <strong className="text-zinc-900 dark:text-zinc-100">{formatBytes(usedBytes)}</strong> ({usedPct.toFixed(2)}%)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500/80 dark:bg-emerald-400/70" />
                <span>
                  Remaining Free: <strong className="text-zinc-900 dark:text-zinc-100">{formatBytes(remainingBytes)}</strong> ({remainingPct.toFixed(2)}%)
                </span>
              </div>
            </div>
          </section>
        );
      })()}

      <section
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleUploadFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col gap-4 rounded-xl border-2 border-dashed p-6 transition ${dragActive
          ? "border-zinc-900 bg-zinc-100 dark:border-zinc-100 dark:bg-zinc-900"
          : "border-zinc-300 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40"
          }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Upload files to{" "}
              <span className="font-semibold">{selectedBucket || "bucket"}</span>
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Drag and drop files here, or click Browse to select files.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFolder();
              }}
              placeholder="New folder (e.g. docs/2026)"
              className="h-9 w-48 rounded-lg border border-zinc-300 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <button
              type="button"
              disabled={!selectedBucket || !newFolderName.trim() || creatingFolder}
              onClick={handleCreateFolder}
              className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {creatingFolder ? "Creating..." : "Create Folder"}
            </button>

            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="Optional folder prefix (e.g. docs/2026)"
              className="h-9 w-56 rounded-lg border border-zinc-300 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => handleUploadFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={!selectedBucket || uploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {uploading ? "Uploading..." : "Browse & Upload"}
            </button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Objects ({filteredObjects.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
                    {selectedBucket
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
    </div>
  );
}
