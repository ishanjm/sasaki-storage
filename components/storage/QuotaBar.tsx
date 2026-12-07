import { formatBytes } from "@/lib/format";

interface QuotaBarProps {
  usedBytes: number;
  quotaGb?: number;
}

export default function QuotaBar({ usedBytes, quotaGb = 20 }: QuotaBarProps) {
  const quotaBytes = quotaGb * 1024 * 1024 * 1024;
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
            Used:{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              {formatBytes(usedBytes)}
            </strong>{" "}
            ({usedPct.toFixed(2)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500/80 dark:bg-emerald-400/70" />
          <span>
            Remaining Free:{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">
              {formatBytes(remainingBytes)}
            </strong>{" "}
            ({remainingPct.toFixed(2)}%)
          </span>
        </div>
      </div>
    </section>
  );
}
