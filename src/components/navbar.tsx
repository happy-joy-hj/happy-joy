"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import HappyJoyLogo from "@/components/brand/happy-joy-logo";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Games", href: "/games" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 mb-10 border-b border-border-subtle bg-surface/95 py-3 backdrop-blur-sm md:mb-12">
      <div className="container flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-xl focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
        >
          <HappyJoyLogo preload />
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex shrink-0 items-center gap-1 sm:gap-3"
        >
          {navItems.map((item) => {
            const isCurrentPage = pathname === item.href;

            const isActive =
              isCurrentPage ||
              (item.href === "/games" && pathname.startsWith("/games/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrentPage ? "page" : undefined}
                className={`inline-flex min-h-11 items-center justify-center rounded-full px-2 text-sm font-semibold text-primary focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-safe:transition-colors sm:px-4 sm:text-base ${
                  isActive ? "bg-surface-selected" : "hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
