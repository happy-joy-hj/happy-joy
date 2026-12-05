import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const description =
  "Discover the personal story, creative inspirations, and little moments of happiness behind Happy Joy.";

export const metadata: Metadata = {
  title: "About",
  description,
  openGraph: {
    title: "About | Happy Joy",
    description,
    url: "/about",
    siteName: "Happy Joy",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "About | Happy Joy",
    description,
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 md:gap-12">
      {/* Introduction */}
      <section
        aria-labelledby="about-title"
        className="flex flex-col items-center gap-4 text-center"
      >
        <p className="flex items-center justify-center gap-2 text-sm font-bold tracking-wider text-secondary-emphasis uppercase">
          <span aria-hidden="true">✦</span>
          The story behind Happy Joy
        </p>

        <h1
          id="about-title"
          className="text-4xl leading-tight text-primary sm:text-5xl lg:text-6xl"
        >
          Happiness in little things.
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
          A little place for happiness, creativity, and curiosity.
        </p>

        <Image
          src="/images/about/story.webp"
          alt=""
          width={1230}
          height={220}
          sizes="(min-width: 1440px) 1152px, 85vw"
          className="h-auto w-full"
        />
      </section>

      {/* Origin story */}
      <section
        aria-labelledby="origin-title"
        className="grid items-center gap-8 border-t border-border-subtle pt-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12"
      >
        <div className="flex flex-col gap-4">
          <h2 id="origin-title" className="text-3xl text-primary sm:text-4xl">
            How it all began
          </h2>

          <p className="text-muted-foreground">
            Happy Joy started with a simple idea: creating a personal brand of
            my own.
          </p>

          <p className="text-muted-foreground">
            I&apos;ve often used &quot;Happy&quot; as my username in games
            because I want to be happy and have fun when playing.
          </p>

          <p className="text-muted-foreground">
            When I began thinking about a name for my brand, &quot;Happy&quot;
            felt like a good starting point, but something seemed to be missing.
            Then the word &quot;Joy&quot; came to mind, and the two just felt
            right together.
          </p>

          <p className="text-muted-foreground">
            After creating the Happy Joy repository, I decided to create a
            GitHub organization under the same name as a home for my personal
            brand and creative projects.
          </p>

          <a
            href="https://github.com/happy-joy-hj"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 w-fit items-center gap-2 rounded-md font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            <i className="fa-brands fa-github text-xl" aria-hidden="true" />
            Happy Joy on GitHub
            <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <div className="relative flex flex-col items-center justify-center gap-4 rounded-3xl border border-border-subtle bg-surface px-6 py-8 text-center sm:py-10">
          <span aria-hidden="true" className="text-2xl text-secondary-emphasis">
            ✦
          </span>

          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-4 font-display text-5xl leading-none font-bold text-primary sm:text-6xl"
          >
            <span className="font-display text-5xl leading-none font-bold text-primary sm:text-6xl">
              HJ
            </span>

            <span className="text-3xl text-secondary-emphasis">↔</span>

            <span className="font-display text-5xl leading-none font-bold text-primary sm:text-6xl">
              JH
            </span>
          </div>

          <p className="font-semibold text-primary">
            A happy little coincidence.
          </p>

          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            The initials of Happy Joy, HJ, happen to be the reverse of my own
            initials, JH.
          </p>
        </div>
      </section>

      {/* Creative inspirations */}
      <section
        aria-labelledby="inspiration-title"
        className="flex flex-col gap-6 border-t border-border-subtle pt-8"
      >
        <div className="flex flex-col gap-2">
          <h2
            id="inspiration-title"
            className="text-3xl text-primary sm:text-4xl"
          >
            A butterfly and a little imagination
          </h2>

          <p className="max-w-3xl text-muted-foreground">
            The original Happy Joy identity was inspired by two things I find
            beautiful: butterflies and the galaxy.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="flex flex-col items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 text-center lg:flex-row lg:text-left">
            <Image
              src="/images/about/warmth.webp"
              alt=""
              width={228}
              height={117}
              sizes="(min-width: 1024px) 176px, 224px"
              className="h-auto w-full max-w-56 shrink-0 lg:w-44"
            />

            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="text-2xl text-primary">A little warmth</h3>

              <p className="leading-relaxed text-muted-foreground">
                Butterflies remind me of spring, pleasant weather, and the
                beauty of nature.
              </p>
            </div>
          </article>

          <article className="flex flex-col items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-5 text-center lg:flex-row lg:text-left">
            <Image
              src="/images/about/wonder.webp"
              alt=""
              width={284}
              height={121}
              sizes="(min-width: 1024px) 176px, 224px"
              className="h-auto w-full max-w-56 shrink-0 lg:w-44"
            />

            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="text-2xl text-primary">A little wonder</h3>

              <p className="leading-relaxed text-muted-foreground">
                The galaxy reminds me of how beautiful and mysterious the
                universe can be.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Future vision */}
      <section
        aria-labelledby="future-title"
        className="grid items-center gap-6 border-t border-border-subtle pt-8 md:grid-cols-[1fr_0.35fr]"
      >
        <div className="flex flex-col gap-4">
          <h2 id="future-title" className="text-3xl text-primary sm:text-4xl">
            A little world that&apos;s still growing.
          </h2>

          <p className="text-muted-foreground">
            My hope is for Happy Joy to become a collection of cute, fun, and
            welcoming games that people can enjoy at their own pace.
          </p>

          <p className="text-muted-foreground">
            Some games might teach you something new, while others might simply
            make you laugh or smile. Learning something along the way is a
            lovely bonus, but sometimes, having fun is enough.
          </p>

          <p className="font-semibold text-primary">
            Happy Joy is still growing, one little game at a time.
          </p>
        </div>

        <Image
          src="/images/about/growing.webp"
          alt=""
          width={283}
          height={116}
          sizes="(min-width: 768px) 256px, 192px"
          className="mx-auto h-auto w-full max-w-48 md:max-w-64"
        />
      </section>

      {/* Closing invitation */}
      <section
        aria-labelledby="about-cta-title"
        className="flex flex-col items-center gap-4 text-center"
      >
        <div className="flex w-full flex-col items-center justify-between gap-6 rounded-2xl border border-border-subtle bg-surface-muted px-6 py-8 md:flex-row md:px-10">
          <h2
            id="about-cta-title"
            className="text-3xl text-primary sm:text-4xl"
          >
            Ready for a little joy?
          </h2>

          <Link
            href="/games"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface-muted focus-visible:outline-none motion-safe:transition-colors"
          >
            Explore our games
            <span
              aria-hidden="true"
              className="text-lg leading-none motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground">
          Thank you for being here.{" "}
          <span aria-hidden="true" className="text-secondary-emphasis">
            ♡
          </span>
        </p>
      </section>
    </div>
  );
}
