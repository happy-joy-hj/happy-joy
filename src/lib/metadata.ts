import type { Metadata } from "next";

export const SITE_NAME = "Happy Joy";

export const SITE_URL = "https://happy-joy.vercel.app";

export const SITE_DESCRIPTION =
  "Take a break and enjoy a growing collection of cute, fun, and welcoming little games.";

const SOCIAL_IMAGE = "/images/brand/social-preview.png";

const SOCIAL_IMAGE_ALT =
  "Happy Joy: A little joy, one game at a time. An orange kitten and Mochi enjoy a sunny garden picnic.";

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
};

export function createPageMetadata({
  title,
  description,
  path,
}: PageMetadataOptions): Metadata {
  const fullTitle = title === SITE_NAME ? SITE_NAME : `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: fullTitle,
      description,
      ...(path ? { url: path } : {}),
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: SOCIAL_IMAGE,
          width: 1200,
          height: 630,
          alt: SOCIAL_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [
        {
          url: SOCIAL_IMAGE,
          alt: SOCIAL_IMAGE_ALT,
        },
      ],
    },
  };
}
