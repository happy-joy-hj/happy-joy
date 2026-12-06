import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";
import { games } from "@/lib/data/games";

export default function sitemap(): MetadataRoute.Sitemap {
  const gamePaths = games
    .filter((game) => !game.disabled && game.href)
    .map((game) => game.href);

  const paths = ["/", "/games", "/about", ...gamePaths];

  return paths.map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
