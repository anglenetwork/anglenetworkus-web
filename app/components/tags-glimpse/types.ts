export interface FeaturedStoryGalleryImage {
  source?: "asset" | "external";
  externalUrl?: string | null;
  image?: unknown;
  alt?: string | null;
  caption?: string | null;
  creditAuthor?: string | null;
  creditSource?: string | null;
}

export interface FeaturedStoryArticle {
  title: string;
  slug: string;
  href?: string;
  readTime?: number | null;
  cover?: {
    source?: "asset" | "external";
    externalUrl?: string | null;
    image?: unknown;
    alt?: string | null;
    caption?: string | null;
    creditAuthor?: string | null;
    creditSource?: string | null;
  } | null;
  imageGallery?: Array<FeaturedStoryGalleryImage> | null;
}

export type TagsGlimpseItem = {
  tagSlug: string;
  tagTitle: string;
  article: FeaturedStoryArticle;
};
