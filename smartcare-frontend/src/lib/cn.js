import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// cn("px-2", cond && "px-4") -> merges Tailwind classes and resolves conflicts.
export const cn = (...inputs) => twMerge(clsx(inputs));
