import { cn } from "@/lib/cn";

const TONES = {
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  sky: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

export function StatGrid({ children, className }) {
  return <div className={cn("mb-6 grid grid-cols-3 gap-2 sm:gap-4", className)}>{children}</div>;
}

export default function StatCard({ label, value, icon: Icon, tone = "brand" }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-surface p-3 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5">
      {Icon && (
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl sm:size-11",
            TONES[tone],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-xs leading-tight text-muted sm:text-sm">{label}</p>
        <p className="text-xl font-semibold tracking-tight text-fg tabular-nums sm:text-2xl">
          {value ?? "-"}
        </p>
      </div>
    </div>
  );
}
