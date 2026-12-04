import Image from "next/image";

const sizes = {
  // Header lockup. Below 360px the wordmark is kept for screen readers only,
  // so the symbol and navigation fit without horizontal overflow.
  md: {
    root: "gap-1.5 sm:gap-2",
    symbol: "size-9 sm:size-11",
    wordmark: "text-lg max-[359px]:sr-only sm:text-2xl",
  },
  // Compact lockup for secondary placements such as the footer.
  sm: {
    root: "gap-1.5",
    symbol: "size-7",
    wordmark: "text-base",
  },
};

type HappyJoyLogoProps = {
  size?: keyof typeof sizes;
  preload?: boolean;
};

/**
 * Happy Joy brand lockup: the Dreamwing butterfly symbol paired with the
 * visible "Happy Joy" wordmark. The symbol is decorative, so the wordmark text
 * alone provides the accessible name (e.g. for a wrapping home link).
 * The Deep Olive wordmark colour is scoped here until brand tokens land.
 */
export default function HappyJoyLogo({
  size = "md",
  preload = false,
}: HappyJoyLogoProps) {
  const styles = sizes[size];

  return (
    <span className={`inline-flex items-center ${styles.root}`}>
      <Image
        src="/images/brand/dreamwing-butterfly.svg"
        alt=""
        width={64}
        height={64}
        preload={preload}
        className={`shrink-0 ${styles.symbol}`}
      />
      <span
        className={`font-extrabold leading-none tracking-tight whitespace-nowrap text-[#465638] ${styles.wordmark}`}
      >
        Happy Joy
      </span>
    </span>
  );
}
