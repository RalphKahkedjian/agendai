import { initials } from "@/lib/format";

const TONES = {
  strong: "bg-primary text-soft",
  soft: "bg-soft text-body",
};

/** Initials in a circle. Decorative: always shown next to the full name. */
export function Avatar({
  name,
  tone = "strong",
  className = "size-10 text-sm",
}: {
  name: string;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${TONES[tone]} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
