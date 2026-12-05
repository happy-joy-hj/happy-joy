import { Game } from "../types";

export const games: Game[] = [
  {
    title: "Friend Quest",
    description:
      "Soft vibes, simple choices, instant joy. Befriend a cute character!",
    href: "/games/friend-quest",
    img: "/images/covers/friend-quest-cover.webp",
  },
  {
    title: "Cozy Tea Corner",
    description:
      "Take a cozy tea break! Choose your brewing temperature and steeping time to discover your sencha's flavor.",
    href: "/games/cozy-tea-corner",
    img: "/images/covers/cozy-tea-corner-cover.webp",
  },
  {
    title: "Coming Soon",
    description:
      "Next game is in progress… something cozy is loading. Stay tuned!",
    href: "",
    img: "/images/covers/coming-soon-cover.webp",
    label: "Coming Soon",
    disabled: true,
  },
];
