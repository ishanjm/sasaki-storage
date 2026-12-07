interface AlertBannerProps {
  variant: "error" | "success";
  message: string;
}

const VARIANT_CLASSES: Record<AlertBannerProps["variant"], string> = {
  error:
    "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200",
};

export default function AlertBanner({ variant, message }: AlertBannerProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${VARIANT_CLASSES[variant]}`}
    >
      {message}
    </div>
  );
}
