import type { ReactNode } from "react";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p
      role="status"
      className="flex items-center gap-3 py-6 text-sm text-muted"
    >
      <span
        aria-hidden
        className="size-4 animate-spin rounded-full border-2 border-line border-t-primary"
      />
      {label}
    </p>
  );
}

export function EmptyState({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-soft text-primary">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="mt-4 font-semibold text-heading">{title}</p>
      <div className="mt-1 max-w-xs text-sm">{children}</div>
    </div>
  );
}

export function ErrorMessage({
  message,
  onRetry,
  retryLabel = "Try again",
}: {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-danger/40 bg-white px-4 py-3 text-sm text-danger"
    >
      <p className="min-w-0 flex-1 basis-48 wrap-anywhere">{message}</p>
      {onRetry && (
        <Button variant="secondary" icon="refresh" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
