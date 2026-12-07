interface StatCardProps {
  label: string;
  value: string | number;
  subtitle: string;
  monoSubtitle?: boolean;
  valueSize?: "lg" | "sm";
}

export default function StatCard({
  label,
  value,
  subtitle,
  monoSubtitle = false,
  valueSize = "lg",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white/90 p-4 shadow-xs transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:hover:border-zinc-700">
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-2 font-semibold text-zinc-900 dark:text-zinc-50 ${
          valueSize === "lg" ? "text-2xl" : "text-sm"
        }`}
      >
        {value}
      </p>
      <p
        className={`mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400 ${
          monoSubtitle ? "font-mono" : ""
        }`}
        title={subtitle}
      >
        {subtitle}
      </p>
    </div>
  );
}
