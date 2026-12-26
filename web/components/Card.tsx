import type { ReactNode } from "react";

export function Card({
  title,
  className = "",
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-card border border-line bg-white p-5 sm:p-6 ${className}`}
    >
      {title && (
        <h2 className="mb-5 text-lg font-semibold text-heading">{title}</h2>
      )}
      {children}
    </section>
  );
}
