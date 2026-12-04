import Link from "next/link";
import HappyJoyLogo from "@/components/brand/happy-joy-logo";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Games", href: "/games" },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-border-subtle bg-surface py-5">
      <div className="container flex flex-col gap-4">
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <HappyJoyLogo size="sm" />

            <p className="text-sm leading-5 text-muted-foreground">
              Little games for happy moments.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex items-center gap-2"
          >
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none motion-safe:transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center justify-between gap-1 border-t border-border-subtle pt-3 text-center text-muted-foreground sm:flex-row">
          <p className="text-sm leading-5">
            © {new Date().getFullYear()} Happy Joy
          </p>

          <p className="text-sm leading-5">
            Made for little moments of joy{" "}
            <span aria-hidden="true" className="text-secondary-emphasis">
              ♡
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
