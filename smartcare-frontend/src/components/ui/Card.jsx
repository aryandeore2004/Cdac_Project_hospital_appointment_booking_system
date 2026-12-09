import { cn } from "@/lib/cn";

export default function Card({ className, children, ...props }) {
  return (
    <div
      className={cn("rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6", className)}
      {...props}
    >
      {children}
    </div>
  );
}
