"use client";

import { useState } from "react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { formatBytes, formatDate } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { deleteObject, setSelectedObject } from "@/store/storageSlice";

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

export default function FileDetailsPanel() {
  const dispatch = useAppDispatch();
  const { selectedObject, selectedBucket } = useAppSelector(
    (state) => state.storage
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!selectedObject || !selectedBucket) return null;

  const fileName = selectedObject.name.split("/").pop() || selectedObject.name;
  const downloadHref = `/api/objects/download?${new URLSearchParams({
    bucket: selectedBucket,
    name: selectedObject.name,
  }).toString()}`;

  const handleDelete = async () => {
    setDeleting(true);
    await dispatch(
      deleteObject({ bucket: selectedBucket, objectName: selectedObject.name })
    );
    setDeleting(false);
    setConfirmOpen(false);
  };

  return (
    <aside className="w-full shrink-0 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 lg:w-72">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          File Details
        </h2>
        <button
          type="button"
          onClick={() => dispatch(setSelectedObject(null))}
          aria-label="Close file details"
          className="rounded-md px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          ✕
        </button>
      </div>

      {isImageFile(selectedObject.name) && (
        <div className="mb-4 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={downloadHref}
            alt={fileName}
            className="max-h-44 w-full object-contain"
          />
        </div>
      )}

      <dl className="flex flex-col gap-3 text-xs">
        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Name</dt>
          <dd className="mt-0.5 break-all font-mono font-medium text-zinc-900 dark:text-zinc-100">
            {fileName}
          </dd>
        </div>

        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Full Path</dt>
          <dd className="mt-0.5 break-all font-mono text-zinc-700 dark:text-zinc-300">
            /{selectedObject.name}
          </dd>
        </div>

        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Size</dt>
          <dd className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
            {formatBytes(selectedObject.size)}
          </dd>
        </div>

        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Last Modified</dt>
          <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
            {formatDate(selectedObject.timeModified)}
          </dd>
        </div>

        {selectedObject.md5 && (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">MD5</dt>
            <dd className="mt-0.5 break-all font-mono text-zinc-700 dark:text-zinc-300">
              {selectedObject.md5}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-5 flex items-center gap-2">
        <a
          href={downloadHref}
          className="flex-1 rounded-lg bg-zinc-900 py-2 text-center text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Download
        </a>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="flex-1 rounded-lg border border-red-200 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-950/50"
        >
          Delete
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete File"
        message={`Are you sure you want to delete "${selectedObject.name}" from ${selectedBucket}?`}
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </aside>
  );
}
