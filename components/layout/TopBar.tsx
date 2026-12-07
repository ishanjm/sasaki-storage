"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchBuckets,
  fetchObjects,
  setSelectedBucket,
} from "@/store/storageSlice";

export default function TopBar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    buckets,
    selectedBucket,
    namespace,
    loadingBuckets,
    loadingObjects,
  } = useAppSelector((state) => state.storage);

  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me")
      .then((res) => setIsAuthenticated(res.ok))
      .catch(() => setIsAuthenticated(false));
  }, []);

  const displayBucket = mounted ? selectedBucket : "";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
    }
  };

  return (
    <header className="sticky top-0 z-20 w-full border-b border-zinc-200/80 bg-white/85 shadow-xs backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="flex w-full flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-sm">
            OCI
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Oracle Object Storage
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {namespace ? `Namespace: ${namespace}` : "File management portal"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select bucket"
            value={displayBucket}
            onChange={(e) => dispatch(setSelectedBucket(e.target.value))}
            disabled={loadingBuckets || buckets.length === 0}
            className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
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
              displayBucket
                ? dispatch(fetchObjects(displayBucket))
                : dispatch(fetchBuckets())
            }
            disabled={loadingObjects || loadingBuckets}
            className="h-9 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {loadingObjects ? "Refreshing..." : "Refresh"}
          </button>

          <ThemeToggle />

          {mounted &&
            (isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="h-9 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Login
              </Link>
            ))}
        </div>
      </div>
    </header>
  );
}
