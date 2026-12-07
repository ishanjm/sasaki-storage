"use client";

import { useEffect, useMemo, useState } from "react";
import ObjectsTable from "@/components/storage/ObjectsTable";
import QuotaBar from "@/components/storage/QuotaBar";
import StorageStatsGrid from "@/components/storage/StorageStatsGrid";
import UploadDropzone from "@/components/storage/UploadDropzone";
import AlertBanner from "@/components/ui/AlertBanner";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchBuckets,
  fetchObjects,
  setSelectedBucket,
  StorageObject,
} from "@/store/storageSlice";

export default function FilePortal() {
  const dispatch = useAppDispatch();
  const {
    buckets,
    selectedBucket,
    namespace,
    objects,
    loadingBuckets,
    loadingObjects,
    error,
    statusMessage,
  } = useAppSelector((state) => state.storage);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    dispatch(fetchBuckets());
  }, [dispatch]);

  useEffect(() => {
    if (selectedBucket) {
      dispatch(fetchObjects(selectedBucket));
    }
  }, [dispatch, selectedBucket]);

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

    return {
      totalBytes,
      count: objects.length,
      avgBytes: objects.length > 0 ? Math.round(totalBytes / objects.length) : 0,
      largest,
      latestModified: latestTime ? new Date(latestTime).toISOString() : null,
    };
  }, [objects]);

  const effectiveBucket = mounted ? selectedBucket : "";
  const quotaGb = Number(process.env.NEXT_PUBLIC_OCI_FREE_QUOTA_GB) || 20;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <header className="flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Oracle Object Storage
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {namespace ? `Namespace: ${namespace}` : "File management portal"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select bucket"
            value={selectedBucket}
            onChange={(e) => dispatch(setSelectedBucket(e.target.value))}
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
            onClick={() =>
              selectedBucket
                ? dispatch(fetchObjects(selectedBucket))
                : dispatch(fetchBuckets())
            }
            disabled={loadingObjects || loadingBuckets}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {loadingObjects ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      {error && <AlertBanner variant="error" message={error} />}
      {statusMessage && <AlertBanner variant="success" message={statusMessage} />}

      <StorageStatsGrid
        totalBytes={storageStats.totalBytes}
        avgBytes={storageStats.avgBytes}
        count={storageStats.count}
        selectedBucket={effectiveBucket}
        largest={storageStats.largest}
        latestModified={storageStats.latestModified}
      />

        <QuotaBar usedBytes={storageStats.totalBytes} quotaGb={quotaGb} />

        <UploadDropzone />

      <ObjectsTable />
    </div>
  );
}
