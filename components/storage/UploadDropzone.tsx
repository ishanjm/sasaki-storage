"use client";

import { useEffect, useRef, useState } from "react";
import CreateFolderModal from "@/components/storage/CreateFolderModal";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setPrefix, uploadFiles } from "@/store/storageSlice";

export default function UploadDropzone() {
  const dispatch = useAppDispatch();
  const { selectedBucket, prefix, currentPath, uploading } = useAppSelector(
    (state) => state.storage
  );

  const [mounted, setMounted] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBucket = mounted ? selectedBucket : "";

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedBucket) return;
    const effectivePrefix = prefix.trim() || currentPath;
    await dispatch(
      uploadFiles({
        bucket: selectedBucket,
        prefix: effectivePrefix,
        files: Array.from(files),
      })
    );
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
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
        className={`flex flex-col gap-4 rounded-xl border-2 border-dashed p-6 transition ${
          dragActive
            ? "border-zinc-900 bg-zinc-100 dark:border-zinc-100 dark:bg-zinc-900"
            : "border-zinc-300 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Upload files to{" "}
              <span className="font-semibold">{displayBucket || "bucket"}</span>
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {dragActive
                ? "Drop files here to upload..."
                : `Drag and drop files here${
                    mounted && currentPath ? ` (into /${currentPath})` : ""
                  }, or click Browse to select files.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!displayBucket}
              onClick={() => setFolderModalOpen(true)}
              className="h-9 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              New Folder
            </button>

            <input
              type="text"
              value={prefix}
              onChange={(e) => dispatch(setPrefix(e.target.value))}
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
              disabled={!displayBucket || uploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {uploading ? "Uploading..." : "Browse & Upload"}
            </button>
          </div>
        </div>
      </section>

      <CreateFolderModal
        open={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
      />
    </>
  );
}
