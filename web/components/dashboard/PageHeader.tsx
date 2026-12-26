import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-heading">
          {title}
        </h1>
        <p className="mt-1.5 text-sm">{description}</p>
      </div>
      {children}
    </header>
  );
}
