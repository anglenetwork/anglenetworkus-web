import {
  NON_REGULAR_POST_BYLINE_ROW_CLASS,
  NON_REGULAR_POST_CONTENT_MAX_WIDTH_CLASS,
  NON_REGULAR_POST_HERO_WIDTH_CLASS,
  NON_REGULAR_POST_MEDIA_SECTION_CLASS,
  POST_ARTICLE_BODY_COLUMN_CLASS,
  REGULAR_POST_BODY_COLUMN_CLASS,
} from "./constants";
import { cn } from "@/lib/utils";
import type { PortableTextBlock } from "@portabletext/types";
import ArticleActions from "./ArticleActions";
import ArticleByline from "./ArticleByline";
import ArticleMedia from "./ArticleMedia";
import PostArticleByline from "../StandardPost/PostArticleByline";
import {
  buildPopularReadsInset,
  PostBodyRichText,
} from "./post-body-rich-text";
import { resolvePostBodyPresentation } from "./resolve-post-body-presentation";
import { splitBodyForInset } from "./split-body-for-inset";
import type { PostBodyProps } from "./types";

export default function PostBody({
  sharePath,
  variant = "default",
  mediaPresentation,
  body,
  cover,
  imageGallery,
  title,
  author,
  date,
  updatedAt,
  slug,
  articleId,
  readTime,
  insetPopularReads,
}: PostBodyProps) {
  const shareUrl = sharePath ?? (slug ? `/post/${slug}` : "");
  const normalizedBody = Array.isArray(body)
    ? (body as PortableTextBlock[])
    : [];
  const bodySplit = splitBodyForInset(normalizedBody);
  const shouldRenderPopularReadsInset =
    bodySplit.shouldInsert && Boolean(insetPopularReads?.length);
  const firstBodySlice = shouldRenderPopularReadsInset
    ? bodySplit.before
    : normalizedBody;
  const secondBodySlice = shouldRenderPopularReadsInset ? bodySplit.after : [];
  const popularReadsInset = buildPopularReadsInset(
    shouldRenderPopularReadsInset,
    insetPopularReads,
  );

  const { coverPresentation, bodyComponents, useWideHero } =
    resolvePostBodyPresentation(variant, mediaPresentation);

  const articleMedia = (
    <ArticleMedia
      cover={cover}
      imageGallery={imageGallery}
      title={title}
      presentation={coverPresentation}
    />
  );

  const richText = (
    <PostBodyRichText
      firstBodySlice={firstBodySlice}
      secondBodySlice={secondBodySlice}
      bodyComponents={bodyComponents}
      popularReadsInset={popularReadsInset}
    />
  );

  if (variant === "editorial") {
    return (
      <div className="mb-8 text-left antialiased">
        <div className={NON_REGULAR_POST_CONTENT_MAX_WIDTH_CLASS}>
          <div className={NON_REGULAR_POST_BYLINE_ROW_CLASS}>
            <ArticleByline
              author={author}
              date={date}
              updatedAt={updatedAt}
              layout="inline"
              showAvatar="xl"
            />
            <ArticleActions
              articleId={articleId}
              slug={slug}
              title={title}
              shareUrl={shareUrl}
            />
          </div>
        </div>

        <div
          className={cn(
            NON_REGULAR_POST_MEDIA_SECTION_CLASS,
            NON_REGULAR_POST_HERO_WIDTH_CLASS,
          )}
        >
          {articleMedia}
        </div>

        <div
          className={cn(
            NON_REGULAR_POST_CONTENT_MAX_WIDTH_CLASS,
            "mt-8 space-y-8",
          )}
        >
          <div className={REGULAR_POST_BODY_COLUMN_CLASS}>{richText}</div>
        </div>
      </div>
    );
  }

  if (variant === "post") {
    return (
      <div className="text-left antialiased">
        {articleMedia}

        <PostArticleByline
          className="mt-4 mb-2 lg:hidden"
          date={date}
          updatedAt={updatedAt}
          author={author}
          readTime={readTime}
          slug={slug}
          articleId={articleId}
          title={title}
          sharePath={sharePath}
        />

        <div className={POST_ARTICLE_BODY_COLUMN_CLASS}>{richText}</div>
      </div>
    );
  }

  return (
    <div className="mb-8 text-left antialiased">
      {useWideHero ? (
        <div className={NON_REGULAR_POST_HERO_WIDTH_CLASS}>{articleMedia}</div>
      ) : (
        articleMedia
      )}

      <div className="space-y-8 text-left">
        <div className={REGULAR_POST_BODY_COLUMN_CLASS}>{richText}</div>
      </div>
    </div>
  );
}
