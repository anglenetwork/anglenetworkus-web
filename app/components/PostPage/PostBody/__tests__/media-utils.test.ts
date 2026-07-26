import { describe, expect, it, vi } from "vitest";

vi.mock("@/sanity/lib/image-url", () => ({
  urlForImage: vi.fn(),
}));

vi.mock("@/lib/editorial-image", () => ({
  resolveEditorialImage: (
    input: { externalUrl?: string | null; alt?: string | null } | null,
    options: { fallbackAlt: string },
  ) => {
    if (!input?.externalUrl) return null;
    return {
      src: input.externalUrl,
      alt: input.alt || options.fallbackAlt,
      unoptimized: false,
      blurDataURL: null,
      caption: null,
      credit: null,
      licenseOrRights: null,
    };
  },
}));

import { buildCoverImageData, buildGalleryImageData } from "../media-utils";

describe("buildGalleryImageData / buildCoverImageData keys", () => {
  it("prefers Sanity _key over src for gallery identity", () => {
    const shared = "https://cdn.example.com/shared.jpg";
    const a = buildGalleryImageData({
      _key: "gallery-a",
      source: "external",
      externalUrl: shared,
    });
    const b = buildGalleryImageData({
      _key: "gallery-b",
      source: "external",
      externalUrl: shared,
    });

    expect(a?.key).toBe("gallery-a");
    expect(b?.key).toBe("gallery-b");
    expect(a?.src).toBe(shared);
    expect(b?.src).toBe(shared);
  });

  it("falls back to src when _key is missing", () => {
    const src = "https://cdn.example.com/cover.jpg";
    const cover = buildCoverImageData(
      { source: "external", externalUrl: src },
      "Headline",
    );
    expect(cover?.key).toBe(src);
  });
});
