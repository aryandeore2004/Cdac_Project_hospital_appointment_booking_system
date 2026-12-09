import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

// Password input with a show / hide button. Same props as FormField.
export default function PasswordField({ label, name, error, hint, className, ...rest }) {
  const [show, setShow] = useState(false);
  const id = `f-${name}`;
  return (
    <div className={cn("mb-4 flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          className="pr-11"
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
        >
          {show ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {hint && !error && <small className="text-xs text-muted">{hint}</small>}
      {error && (
        <small className="text-xs font-medium text-red-600 dark:text-red-400">{error}</small>
      )}
    </div>
  );
}
