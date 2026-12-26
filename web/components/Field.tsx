import type { ComponentProps, ReactNode } from "react";

// text-base (16px) stops iOS from zooming in when a field gets focus.
export const inputClass =
  "min-h-11 w-full rounded-control border border-line bg-white px-3 text-base text-heading placeholder:text-muted/60";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-muted">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${inputClass} ${className}`} {...props} />;
}
