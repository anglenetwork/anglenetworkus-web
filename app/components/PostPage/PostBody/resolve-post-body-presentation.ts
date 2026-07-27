import type { PortableTextComponents } from "@portabletext/react";
import {
  nonRegularPortableTextComponents,
  portableTextComponents,
  postArticleBodyComponents,
} from "./PortableTextComponents";
import type { MediaPresentation, PostBodyProps } from "./types";

export type PostBodyPresentation = {
  coverPresentation: MediaPresentation;
  bodyComponents: PortableTextComponents;
  useWideHero: boolean;
};

export function resolvePostBodyPresentation(
  variant: NonNullable<PostBodyProps["variant"]>,
  mediaPresentation: PostBodyProps["mediaPresentation"],
): PostBodyPresentation {
  const coverPresentation =
    mediaPresentation ??
    (variant === "editorial"
      ? "editorial"
      : variant === "post"
        ? "postStandard"
        : "default");
  const bodyComponents =
    variant === "post"
      ? postArticleBodyComponents
      : variant === "editorial" || coverPresentation === "nonRegularCover"
        ? nonRegularPortableTextComponents
        : portableTextComponents;
  const useWideHero =
    variant === "editorial" || coverPresentation === "nonRegularCover";

  return { coverPresentation, bodyComponents, useWideHero };
}
