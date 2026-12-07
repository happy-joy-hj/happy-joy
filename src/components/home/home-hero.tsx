import Image from "next/image";
import Link from "next/link";
import GreetingClock from "@/components/greeting-clock";

export default function HomeHero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12"
    >
      <div className="flex min-w-0 flex-col items-center gap-5 text-center lg:items-start lg:text-left">
        <p className="flex items-center gap-2 text-sm font-bold tracking-wider text-secondary-emphasis uppercase">
          <span aria-hidden="true">✦</span>
          Your little corner of joy
        </p>

        <h1
          id="home-hero-title"
          className="max-w-xl text-4xl leading-tight font-bold text-primary sm:text-5xl xl:text-6xl"
        >
          A little joy, one game at a time.
        </h1>

        <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
          Take a break, get comfy, and find something that makes you smile.
        </p>

        <Link
          href="/games"
          className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-safe:transition-colors"
        >
          Find a game
          <span aria-hidden="true" className="text-xl leading-none">
            →
          </span>
        </Link>

        <GreetingClock />
      </div>

      <div className="min-w-0">
        <Image
          src="/images/home/hero.webp"
          alt="An orange kitten and Mochi enjoying a tea picnic in a sunny garden beneath a butterfly."
          width={1440}
          height={960}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1280px) 600px, (min-width: 1024px) 45vw, (min-width: 768px) calc(90vw - 64px), calc(90vw - 48px)"
          className="h-auto w-full rounded-3xl"
        />
      </div>
    </section>
  );
}
