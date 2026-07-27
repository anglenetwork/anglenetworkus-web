import type { ReactNode } from "react";
import { PortableText } from "@portabletext/react";
import type { PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import type { ArticleSidebarPost } from "@/app/lib/article-family/types";
import PostSelectedNews from "../PostSelectedNews";

type PostBodyRichTextProps = {
  firstBodySlice: PortableTextBlock[];
  secondBodySlice: PortableTextBlock[];
  bodyComponents: PortableTextComponents;
  popularReadsInset: ReactNode;
};

export function PostBodyRichText({
  firstBodySlice,
  secondBodySlice,
  bodyComponents,
  popularReadsInset,
}: PostBodyRichTextProps) {
  return (
    <>
      <PortableText value={firstBodySlice} components={bodyComponents} />
      {popularReadsInset}
      {secondBodySlice.length > 0 && (
        <PortableText value={secondBodySlice} components={bodyComponents} />
      )}
    </>
  );
}

export function buildPopularReadsInset(
  shouldRender: boolean,
  insetPopularReads: ArticleSidebarPost[] | undefined,
): ReactNode {
  if (!shouldRender) return null;

  return (
    <aside
      className="my-8 lg:hidden"
      data-testid="in-body-popular-reads"
      aria-label="Popular Reads"
    >
      <PostSelectedNews
        latestNews={insetPopularReads ?? []}
        title="Popular Reads"
      />
    </aside>
  );
}
