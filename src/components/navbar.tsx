"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import HappyJoyLogo from "@/components/brand/happy-joy-logo";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Games", href: "/games" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-10 mb-10 flex flex-row items-center gap-8 border-b border-border-subtle bg-surface/80 py-3 backdrop-blur md:mb-12">
      <div className="container flex items-center justify-between">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-xl focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none"
        >
          <HappyJoyLogo preload />
        </Link>

        <nav className="flex items-center gap-5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-xl px-3 py-2 font-semibold focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none ${
                  isActive
                    ? "bg-secondary text-secondary-foreground hover:opacity-90"
                    : "text-primary hover:bg-secondary/15"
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
