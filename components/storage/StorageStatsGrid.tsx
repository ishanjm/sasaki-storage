import StatCard from "@/components/ui/StatCard";
import { formatBytes, formatDate } from "@/lib/format";
import type { StorageObject } from "@/store/storageSlice";

interface StorageStatsGridProps {
  totalBytes: number;
  avgBytes: number;
  count: number;
  selectedBucket: string;
  largest: StorageObject | null;
  latestModified: string | null;
}

export default function StorageStatsGrid({
  totalBytes,
  avgBytes,
  count,
  selectedBucket,
  largest,
  latestModified,
}: StorageStatsGridProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Storage Used"
        value={formatBytes(totalBytes)}
        subtitle={`Avg ${formatBytes(avgBytes)} / object`}
      />
      <StatCard
        label="Total Objects"
        value={count}
        subtitle={`In ${selectedBucket || "selected bucket"}`}
      />
      <StatCard
        label="Largest Object"
        value={largest ? formatBytes(largest.size) : "—"}
        subtitle={largest ? largest.name : "No objects"}
        monoSubtitle
      />
      <StatCard
        label="Last Updated"
        value={formatDate(latestModified)}
        subtitle="Most recent object change"
        valueSize="sm"
      />
    </section>
  );
}
