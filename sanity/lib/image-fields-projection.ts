/** Shared GROQ field list for coverMedia, galleryImageItem, and editorialImage. */
export const imageFieldsProjection = `
  source,
  externalUrl,
  image,
  "lqip": image.asset->metadata.lqip,
  "dimensions": image.asset->metadata.dimensions { width, height },
  alt,
  caption,
  creditAuthor,
  creditSource,
  licenseOrRights
`;

export const coverFieldsProjection = `
  cover{
    ${imageFieldsProjection}
  }
`;

export const imageGalleryFieldsProjection = `
  "imageGallery": imageGallery[]{
    _key,
    ${imageFieldsProjection}
  }
`;
