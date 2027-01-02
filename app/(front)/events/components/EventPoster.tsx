import { ImagePlaceholder } from '@/components/ui/ImagePlaceholder'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { PhotoViewer } from '@/components/ui/PhotoViewer'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import type { SanityEvent } from '@/sanity/lib/types'

export function EventPoster({ event, sizes }: {
  event: Pick<SanityEvent, '_id' | 'title' | 'image'> & {
    imageDimensions?: { width?: number; height?: number } | null
  }
  sizes: string
}) {
  const { image, imageDimensions, title } = event
  if (!hasImageAsset(image)) return <ImagePlaceholder className="event-poster" />

  const width = imageDimensions?.width || 1200
  const height = imageDimensions?.height || 675
  const thumbUrl = urlFor(image).ignoreImageParams().width(900).fit('max').auto('format').url()
  return (
    <PhotoViewer
      className={`event-poster${width > height ? ' event-landscape' : ''}`}
      photos={[{ id: event._id, alt: title, width, height, thumbUrl, fullUrl: originalImageUrl(image) }]}
    >
      <ImageWithFallback
        src={thumbUrl}
        alt={title}
        fill
        sizes={sizes}
        className="object-contain"
      />
    </PhotoViewer>
  )
}
