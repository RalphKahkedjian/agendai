"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Business } from "@/lib/api";
import { Avatar } from "./Avatar";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";

const SECTIONS: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Today", icon: "calendar" },
  { href: "/dashboard/services", label: "Services", icon: "list" },
  { href: "/dashboard/hours", label: "Hours", icon: "clock" },
  { href: "/dashboard/assistant", label: "Assistant", icon: "chat" },
  { href: "/dashboard/share", label: "Share", icon: "link" },
];

/** A column on large screens, a top bar on small ones. */
export function Sidebar({
  business,
  onSwitch,
}: {
  business: Business;
  onSwitch: () => void;
}) {
  const pathname = usePathname();
  return (
    <aside className="flex flex-col bg-heading px-3 py-3 md:sticky md:top-0 md:h-dvh md:w-64 md:shrink-0 md:px-4 md:py-6">
      <div className="flex items-center justify-between gap-4 px-1 md:px-2">
        <Logo />
        <div className="flex min-w-0 items-center gap-1 md:hidden">
          <div className="min-w-0 text-right">
            <p className="truncate text-sm font-semibold text-soft">
              {business.name}
            </p>
            <p className="text-xs text-nav">Business ID: {business.id}</p>
          </div>
          <button
            type="button"
            aria-label="Switch business"
            onClick={onSwitch}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-nav hover:text-soft"
          >
            <Icon name="switch" />
          </button>
        </div>
      </div>

      <nav
        aria-label="Dashboard"
        className="mt-3 grid grid-cols-5 gap-1 md:mt-10 md:flex md:flex-col md:gap-1.5"
      >
        {SECTIONS.map(({ href, label, icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-control text-[11px] font-medium transition-colors md:min-h-11 md:flex-row md:justify-start md:gap-3 md:px-3 md:text-sm ${
                active
                  ? "bg-body text-soft"
                  : "text-nav hover:bg-body/40 hover:text-soft"
              }`}
            >
              <Icon name={icon} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-body pt-5 md:block">
        <div className="flex items-center gap-3 px-2">
          <Avatar name={business.name} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-soft">
              {business.name}
            </p>
            <p className="text-xs text-nav">Business ID: {business.id}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitch}
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-control px-3 text-sm font-medium text-nav transition-colors hover:bg-body/40 hover:text-soft"
        >
          <Icon name="switch" className="size-4.5" />
          Switch business
        </button>
      </div>
    </aside>
  );
}
