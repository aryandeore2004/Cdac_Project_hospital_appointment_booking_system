import { cn } from "@/lib/cn";

export function PageTitle({ className, children }) {
  return (
    <h1 className={cn("mb-1 text-2xl font-semibold tracking-tight text-fg sm:text-3xl", className)}>
      {children}
    </h1>
  );
}

export function PageSubtitle({ className, children }) {
  return <p className={cn("mb-6 text-sm text-muted", className)}>{children}</p>;
}

export function SectionTitle({ className, children }) {
  return (
    <h2 className={cn("mt-8 mb-3 text-lg font-semibold tracking-tight text-fg", className)}>
      {children}
    </h2>
  );
}
