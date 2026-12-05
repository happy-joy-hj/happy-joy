import { Game } from "../types";

export const games: Game[] = [
  {
    title: "Friend Quest",
    category: "Playful adventure",
    description: "Make a new friend in this playful little adventure.",
    href: "/games/friend-quest",
    img: "/images/covers/friend-quest-cover.webp",
  },
  {
    title: "Cozy Tea Corner",
    category: "Cozy simulation",
    description: "Brew a cup of tea and discover Mochi's favorite flavor.",
    href: "/games/cozy-tea-corner",
    img: "/images/covers/cozy-tea-corner-cover.webp",
  },
  {
    title: "Coming Soon",
    category: "In the making",
    description: "A little surprise is taking shape. Stay tuned!",
    href: "",
    img: "/images/covers/coming-soon-cover.webp",
    label: "In development",
    disabled: true,
  },
];
