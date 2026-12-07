import Link from "next/link";
import Image from "next/image";
import { Game } from "@/lib/types";

type GameCardProps = Game & {
  preload?: boolean;
};

export default function GameCard({
  title,
  category,
  description,
  img,
  href,
  label,
  disabled = false,
  preload = false,
}: GameCardProps) {
  const actionLabel = label ?? (disabled ? "Coming soon" : "Play");

  const content = (
    <>
      <div className="overflow-hidden rounded-t-2xl">
        <Image
          src={img || "/images/covers/default-cover.webp"}
          alt=""
          width={1200}
          height={800}
          preload={preload}
          sizes="(min-width: 1387px) 368px, (min-width: 1280px) calc(30vw - 48px), (min-width: 1024px) calc(30vw - 42.67px), (min-width: 768px) calc(45vw - 42px), (min-width: 640px) calc(45vw - 34px), calc(90vw - 48px)"
          className="aspect-3/2 w-full object-cover motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-out motion-safe:group-hover:scale-[1.035]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
        {category && (
          <p className="text-xs leading-5 font-bold tracking-wider text-secondary-emphasis uppercase">
            {category}
          </p>
        )}

        <h3 className="text-2xl leading-tight text-primary">{title}</h3>

        <p className="text-base leading-relaxed text-muted-foreground">
          {description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center border-t border-border-subtle pt-4">
            {disabled ? (
              <span className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="text-lg text-secondary-emphasis"
                >
                  ✦
                </span>

                {actionLabel}
              </span>
            ) : (
              <span className="inline-flex min-h-11 items-center justify-center gap-3 rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-foreground group-hover:bg-primary/90 motion-safe:transition-colors">
                {actionLabel}

                <span
                  aria-hidden="true"
                  className="text-lg leading-none motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-border-subtle bg-surface ${
        disabled
          ? ""
          : "hover:border-primary/50 hover:shadow-[0_8px_22px_rgba(70,86,56,0.12)] motion-safe:transition-[translate,box-shadow,border-color] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-1"
      }`}
    >
      {disabled ? (
        <div className="flex flex-1 flex-col">{content}</div>
      ) : (
        <Link
          href={href}
          aria-label={`${actionLabel} ${title}`}
          className="group flex flex-1 flex-col rounded-2xl focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          {content}
        </Link>
      )}
    </article>
  );
}
