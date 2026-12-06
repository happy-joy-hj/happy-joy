import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Cozy Tea Corner",
  description:
    "Take a cozy tea break with Mochi. Experiment with water temperature and steeping time to discover the flavors of sencha.",
  path: "/games/cozy-tea-corner",
});

export default function CozyTeaCornerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
