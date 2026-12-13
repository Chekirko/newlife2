import createImageUrlBuilder from '@sanity/image-url'
import { SanityImageSource } from "@sanity/image-url/lib/types/types";

import { dataset, projectId } from '../env'

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId, dataset })

/** Raw Sanity image fields must contain a usable asset reference before URL generation. */
export function hasImageAsset<T>(value: T): value is T & { asset: { _ref: string } } {
  const ref = (value as { asset?: { _ref?: unknown } } | null)?.asset?._ref
  return typeof ref === 'string' && /^image-[a-zA-Z0-9]+-[1-9]\d*x[1-9]\d*-[a-zA-Z0-9]+$/.test(ref)
}

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source)
}

/** Full resolution and maximum CDN quality; pair with Image unoptimized. */
export const originalImageUrl = (source: SanityImageSource) =>
  builder.image(source).ignoreImageParams().quality(100).url()
