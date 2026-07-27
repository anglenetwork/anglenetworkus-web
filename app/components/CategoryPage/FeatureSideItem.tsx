import type { Article } from "./types";
import {
  FeatureSideCompactLayout,
  FeatureSideFeatureLayout,
  FeatureSideMiniLayout,
  FeatureSideStackedLayout,
  type FeatureSideItemVariant,
} from "./feature-side-item-layouts";

interface FeatureSideItemProps {
  article: Article;
  variant?: FeatureSideItemVariant;
  layout?: "stacked" | "compact" | "mini" | "feature";
}

export function FeatureSideItem({
  article,
  variant = "light",
  layout = "stacked",
}: FeatureSideItemProps) {
  const href = article.href ?? `/post/${article.slug}`;
  const imageSrc =
    article.imageUrl ||
    "/placeholder.svg?height=200&width=300&query=news article";
  const imageAlt = article.imageAlt?.trim() || article.title;
  const readTimeClassName = variant === "news" ? "text-news-muted" : undefined;

  const viewModel = {
    href,
    title: article.title,
    imageSrc,
    imageAlt,
    imageUnoptimized: article.imageUnoptimized,
    readTime: article.readTime,
    variant,
    readTimeClassName,
  };

  if (layout === "mini") {
    return <FeatureSideMiniLayout {...viewModel} />;
  }

  if (layout === "feature") {
    return <FeatureSideFeatureLayout {...viewModel} />;
  }

  if (layout === "compact") {
    return <FeatureSideCompactLayout {...viewModel} />;
  }

  return <FeatureSideStackedLayout {...viewModel} />;
}
