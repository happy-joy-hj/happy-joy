import { Game } from "@/lib/types";
import GameCard from "./game-card";

type GameSectionProps = {
  title?: string;
  games: Game[];
  limit?: number;
  preloadFirst?: boolean;
  hideTitle?: boolean;
};

export default function GameSection({
  title = "Find your little adventure",
  games,
  limit,
  preloadFirst = false,
  hideTitle = false,
}: GameSectionProps) {
  const visibleGames =
    typeof limit === "number" ? games.slice(0, limit) : games;

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:gap-8">
      <h2
        className={hideTitle ? "sr-only" : "text-3xl text-primary sm:text-4xl"}
      >
        {title}
      </h2>

      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {visibleGames.map((game, index) => (
          <GameCard
            key={game.title}
            {...game}
            preload={preloadFirst && index === 0}
          />
        ))}
      </div>
    </section>
  );
}
