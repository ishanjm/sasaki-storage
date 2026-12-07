"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createFolder, setNewFolderName } from "@/store/storageSlice";

interface CreateFolderModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateFolderModal({
  open,
  onClose,
}: CreateFolderModalProps) {
  const dispatch = useAppDispatch();
  const { selectedBucket, currentPath, newFolderName, creatingFolder } =
    useAppSelector((state) => state.storage);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFolderName.trim().replace(/^\/+|\/+$/g, "");
    if (!clean || !selectedBucket) return;
    const targetFolder = currentPath ? `${currentPath}${clean}` : clean;
    const result = await dispatch(
      createFolder({
        bucket: selectedBucket,
        folderName: targetFolder,
      })
    );
    if (createFolder.fulfilled.match(result)) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-folder-title"
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="create-folder-title"
          className="text-base font-semibold text-zinc-900 dark:text-zinc-50"
        >
          Create New Folder
        </h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Location:{" "}
          <span className="font-mono text-zinc-700 dark:text-zinc-300">
            {currentPath ? `/${currentPath}` : "/ (Root)"}
          </span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <input
            ref={inputRef}
            type="text"
            value={newFolderName}
            onChange={(e) => dispatch(setNewFolderName(e.target.value))}
            placeholder="Folder name (e.g. docs or docs/2026)"
            className="h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedBucket || !newFolderName.trim() || creatingFolder}
              className="h-9 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {creatingFolder ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
