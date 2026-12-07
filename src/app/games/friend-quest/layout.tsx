import type { ReactNode } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Friend Quest",
  description:
    "Meet a cute little kitten and make a new friend in this playful, lighthearted friendship adventure.",
  path: "/games/friend-quest",
});

export default function FriendQuestLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
