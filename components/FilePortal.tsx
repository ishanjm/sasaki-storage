"use client";

import { useEffect, useMemo, useState } from "react";
import ProtectedLayout from "@/components/layout/ProtectedLayout";
import FileDetailsPanel from "@/components/storage/FileDetailsPanel";
import FolderTree from "@/components/storage/FolderTree";
import ObjectsTable from "@/components/storage/ObjectsTable";
import QuotaBar from "@/components/storage/QuotaBar";
import StorageStatsGrid from "@/components/storage/StorageStatsGrid";
import UploadDropzone from "@/components/storage/UploadDropzone";
import AlertBanner from "@/components/ui/AlertBanner";
import CrudLoader from "@/components/ui/CrudLoader";
import PageLoader from "@/components/ui/PageLoader";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchBuckets,
  fetchObjects,
  StorageObject,
} from "@/store/storageSlice";

export default function FilePortal() {
  const dispatch = useAppDispatch();
  const {
    selectedBucket,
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
  const isInitialLoading =
    (loadingBuckets || loadingObjects) && objects.length === 0 && !error;

  return (
    <ProtectedLayout>
      {error && <AlertBanner variant="error" message={error} />}
      {statusMessage && (
        <AlertBanner variant="success" message={statusMessage} />
      )}

      {isInitialLoading ? (
        <PageLoader label="Loading storage data..." />
      ) : (
        <>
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

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <FolderTree />
            <div className="min-w-0 flex-1">
              <ObjectsTable />
            </div>
            <FileDetailsPanel />
          </div>
        </>
      )}

      <CrudLoader />
    </ProtectedLayout>
  );
}
