/** Shared with hero `ImageRenderer` and LCP preload — keep in sync. */
import { HOMEPAGE_COVER_MAX_WIDTH } from "./homepage-cover-image";

export const HOMEPAGE_HERO_LCP_IMAGE = {
  /** Match `heroMain` CDN max so preload URL equals the painted request. */
  width: HOMEPAGE_COVER_MAX_WIDTH.heroMain,
  /** 4:3 — matches mobile hero height calc `(width * 3) / 4`. */
  height: Math.round((HOMEPAGE_COVER_MAX_WIDTH.heroMain * 3) / 4),
  quality: 60,
  /** Shared by mobile LCP, desktop hero, and `preloadHeroLcpImage`. */
  sizes: "(max-width: 1023px) 100vw, 720px",
} as const;
