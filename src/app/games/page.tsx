import Image from "next/image";
import GameSection from "@/components/game-section";
import { games } from "@/lib/data/games";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Games",
  description:
    "Explore Happy Joy's collection of cute and fun games, from playful friendship adventures to cozy tea breaks.",
  path: "/games",
});

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 md:gap-10">
      <section
        aria-labelledby="games-page-title"
        className="grid items-center gap-8 border-b border-border-subtle pb-8 lg:grid-cols-[1fr_0.7fr]"
      >
        <div className="flex min-w-0 flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-bold tracking-wider text-secondary-emphasis uppercase">
            <span aria-hidden="true">✦</span>
            The Happy Joy collection
          </p>

          <h1
            id="games-page-title"
            className="text-4xl leading-tight text-primary sm:text-5xl xl:text-6xl"
          >
            Explore our games.
          </h1>

          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            A little adventure, a cozy break, or simply a reason to smile. Find
            something that feels right for you today.
          </p>
        </div>

        <div className="hidden min-w-0 justify-end lg:flex">
          <Image
            src="/images/decorations/games-header-vignette.webp"
            alt=""
            width={690}
            height={262}
            sizes="(min-width: 1280px) 448px, 36vw"
            className="h-auto w-full max-w-md object-contain"
          />
        </div>
      </section>

      <GameSection
        title="Pick your next adventure"
        games={games}
        preloadFirst
        hideTitle
      />
    </div>
  );
}
