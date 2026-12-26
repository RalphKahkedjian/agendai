import { Icon } from "./Icon";

export function Logo({ className = "text-soft" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 text-xl font-bold ${className}`}>
      <span className="flex size-9 items-center justify-center rounded-control bg-primary text-soft">
        <Icon name="calendar" />
      </span>
      agendai
    </p>
  );
}
