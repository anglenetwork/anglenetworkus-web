import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Stacked editorial lockup proportions (from brand HTML):
 * - "The" ≈ 0.316 of Angle size, medium, wider tracking
 * - "Angle" = 1em bold, leading 0.95
 * Container `font-size` scales the whole mark.
 */
const wordmarkSizeClass = {
  navbar: "text-3xl",
  footer: "text-5xl",
  large: "text-6xl",
} as const;

type WordmarkSize = keyof typeof wordmarkSizeClass;

type WordmarkProps = {
  theme?: "light" | "dark";
  size?: WordmarkSize;
  className?: string;
};

export function Wordmark({
  theme = "light",
  size = "navbar",
  className,
}: WordmarkProps) {
  const textColor = theme === "light" ? "text-angle-ink" : "text-white";

  return (
    <span
      className={cn(
        "inline-block font-brand leading-none",
        wordmarkSizeClass[size],
        textColor,
        className,
      )}
    >
      <span className="mb-[0.08em] ml-[0.04em] block font-medium text-[0.316em] capitalize leading-none tracking-widest">
        The
      </span>
      <span className="block font-bold capitalize leading-none tracking-normal">
        Angle
      </span>
    </span>
  );
}

interface LogoProps {
  variant?: "default" | "logo-only";
}

export function Logo({ variant = "default" }: LogoProps) {
  if (variant === "logo-only") {
    return (
      <Link href="/" className="flex items-center" aria-label="The Angle">
        <Wordmark size="large" />
      </Link>
    );
  }

  return (
    <Link href="/" className="flex shrink-0 items-center" aria-label="The Angle">
      <Wordmark size="navbar" />
    </Link>
  );
}
