"use client";

import { useAppSelector } from "@/store/hooks";

export default function CrudLoader() {
  const {
    loadingBuckets,
    loadingObjects,
    uploading,
    creatingFolder,
    deleting,
    renaming,
  } = useAppSelector((state) => state.storage);

  let label: string | null = null;
  if (uploading) label = "Uploading files...";
  else if (creatingFolder) label = "Creating folder...";
  else if (renaming) label = "Renaming...";
  else if (deleting) label = "Deleting...";
  else if (loadingBuckets) label = "Loading buckets...";
  else if (loadingObjects) label = "Loading objects...";

  if (!label) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white/95 px-4 py-2.5 text-xs font-medium text-zinc-800 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-100"
    >
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-600 dark:border-zinc-700 dark:border-t-indigo-400" />
      <span>{label}</span>
    </div>
  );
}
