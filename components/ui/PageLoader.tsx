interface PageLoaderProps {
  label?: string;
}

export default function PageLoader({ label = "Loading..." }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-3"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-zinc-200 border-t-indigo-600 dark:border-zinc-800 dark:border-t-indigo-400" />
      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
    </div>
  );
}
