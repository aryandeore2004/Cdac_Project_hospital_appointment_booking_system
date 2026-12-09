import { Input, Select, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

// One labelled input / select / textarea with optional hint and error text.
// as: "input" (default) | "select" | "textarea"
// For selects pass options=[{value,label}] and optional placeholder (empty first option).
export default function FormField({
  label,
  name,
  as = "input",
  options = [],
  placeholder,
  error,
  hint,
  className,
  ...rest
}) {
  const id = `f-${name}`;
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const common = {
    id,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  };

  let control;
  if (as === "select") {
    control = (
      <Select {...common} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    );
  } else if (as === "textarea") {
    control = <Textarea {...common} placeholder={placeholder} {...rest} />;
  } else {
    control = <Input {...common} placeholder={placeholder} {...rest} />;
  }

  return (
    <div className={cn("mb-4 flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      {control}
      {hint && !error && (
        <small id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </small>
      )}
      {error && (
        <small id={`${id}-err`} className="text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </small>
      )}
    </div>
  );
}
