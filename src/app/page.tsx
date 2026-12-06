import GameSection from "@/components/game-section";
import HomeHero from "@/components/home/home-hero";
import { games } from "@/lib/data/games";
import {
  SITE_NAME,
  SITE_DESCRIPTION,
  createPageMetadata,
} from "@/lib/metadata";

export const metadata = {
  ...createPageMetadata({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  title: {
    absolute: SITE_NAME,
  },
};

export default function Home() {
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <HomeHero />

      <GameSection title="Find your little adventure" games={games} limit={4} />
    </div>
  );
}
