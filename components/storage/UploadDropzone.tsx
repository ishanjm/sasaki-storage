"use client";

import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createFolder,
  setNewFolderName,
  setPrefix,
  uploadFiles,
} from "@/store/storageSlice";

export default function UploadDropzone() {
  const dispatch = useAppDispatch();
  const { selectedBucket, prefix, newFolderName, uploading, creatingFolder } =
    useAppSelector((state) => state.storage);

  const [mounted, setMounted] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayBucket = mounted ? selectedBucket : "";

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedBucket) return;
    await dispatch(
      uploadFiles({
        bucket: selectedBucket,
        prefix,
        files: Array.from(files),
      })
    );
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCreateFolder = async () => {
    const clean = newFolderName.trim().replace(/^\/+|\/+$/g, "");
    if (!clean || !selectedBucket) return;
    await dispatch(
      createFolder({
        bucket: selectedBucket,
        folderName: clean,
      })
    );
  };

  return (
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
            Drag and drop files here, or click Browse to select files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => dispatch(setNewFolderName(e.target.value))}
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
  );
}
