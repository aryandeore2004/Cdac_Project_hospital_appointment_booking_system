import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

const controlClass = cn(
  "block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg shadow-sm",
  "transition-colors placeholder:text-muted",
  "focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25 focus:outline-none",
  "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted",
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-500/25",
);

export function Input({ className, ...props }) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Textarea({ className, rows = 4, ...props }) {
  return <textarea rows={rows} className={cn(controlClass, "h-auto py-2", className)} {...props} />;
}

export function Select({ className, wrapperClassName, children, ...props }) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select className={cn(controlClass, "appearance-none pr-9", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  );
}
