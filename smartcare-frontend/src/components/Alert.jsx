import { CircleAlert, CircleCheck, Info, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const TONES = {
  error: {
    icon: CircleAlert,
    cls: "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200",
  },
  success: {
    icon: CircleCheck,
    cls: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  },
  info: {
    icon: Info,
    cls: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
  },
};

// <Alert type="error|success|info">message</Alert> - renders nothing if there is no message.
export default function Alert({ type = "error", children, className }) {
  if (!children) return null;
  const { icon: Icon, cls } = TONES[type] || TONES.error;
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "mb-4 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        cls,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}

export function Loading({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted" role="status">
      <LoaderCircle className="size-5 animate-spin text-brand-600" aria-hidden="true" />
      {text}
    </div>
  );
}
