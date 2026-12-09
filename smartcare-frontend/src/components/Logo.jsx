import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/cn";

export default function Logo({ className, light = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid size-9 place-items-center rounded-xl shadow-sm",
          light ? "bg-white/15 text-white ring-1 ring-white/30" : "bg-brand-600 text-white",
        )}
      >
        <HeartPulse className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn("text-lg font-semibold tracking-tight", light ? "text-white" : "text-fg")}
      >
        SmartCare
      </span>
    </span>
  );
}
