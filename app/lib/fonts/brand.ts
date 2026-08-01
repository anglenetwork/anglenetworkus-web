import { Urbanist } from "next/font/google";

/** Brand/wordmark font (Urbanist). Preloaded — navbar + footer logo. */
export const brandFont = Urbanist({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-brand",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});
