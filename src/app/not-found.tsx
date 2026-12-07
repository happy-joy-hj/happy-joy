import Image from "next/image";
import Link from "next/link";
import SiteIcon from "@/components/ui/site-icon";

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 py-4 text-center sm:gap-8 sm:py-8"
    >
      <Image
        src="/images/errors/little-detour.webp"
        alt=""
        width={1056}
        height={428}
        preload
        sizes="(min-width: 768px) 672px, 85vw"
        className="h-auto w-full max-w-2xl"
      />

      <div className="flex flex-col items-center gap-3">
        <p className="flex items-center justify-center gap-2 text-sm font-bold tracking-wider text-secondary-emphasis uppercase">
          <span aria-hidden="true">✦</span>
          404 · Page not found
        </p>

        <h1
          id="not-found-title"
          className="text-4xl leading-tight text-primary sm:text-5xl lg:text-6xl"
        >
          Oops! A little detour.
        </h1>

        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
          Looks like you&apos;ve wandered off the garden path. There&apos;s
          still plenty of joy waiting for you!
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-safe:transition-colors"
        >
          <SiteIcon name="home" className="size-4 shrink-0" />
          Back to Home
        </Link>

        <Link
          href="/games"
          className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-3 font-bold text-primary hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-safe:transition-colors"
        >
          Explore games
          <span
            aria-hidden="true"
            className="text-lg leading-none motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
