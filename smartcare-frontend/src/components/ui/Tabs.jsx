import { cn } from "@/lib/cn";

// Segmented control. items = [{ value, label, count? }]
export default function Tabs({ items, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn(
        "mb-4 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1",
        className,
      )}
    >
      {items.map((t) => (
        <button
          key={t.value}
          role="tab"
          type="button"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "rounded-lg px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
            value === t.value
              ? "bg-surface text-brand-700 shadow-sm dark:text-brand-300"
              : "text-muted hover:text-fg",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className="ml-1.5 rounded-full bg-brand-100 px-1.5 text-xs text-brand-800 dark:bg-brand-900/50 dark:text-brand-200">
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
