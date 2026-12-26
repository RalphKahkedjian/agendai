import type { ComponentProps } from "react";
import { Icon, type IconName } from "./Icon";

const VARIANTS = {
  primary: "bg-primary text-soft hover:bg-body",
  secondary: "border border-line bg-white text-body hover:bg-soft",
  danger: "bg-danger text-white hover:opacity-90",
  dangerText: "text-danger hover:bg-danger/5",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
};

export function Button({
  variant = "primary",
  type = "button",
  icon,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {icon && <Icon name={icon} className="size-4.5" />}
      {children}
    </button>
  );
}
