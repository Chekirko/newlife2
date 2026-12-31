import { AlbumPrints } from '@/components/ui/AlbumPrints'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { PhotoViewer, type PhotoItem } from '@/components'

interface NewsPhotoGalleryProps {
  photos: PhotoItem[]
  startIndex: number
}

export function NewsPhotoGallery({ photos, startIndex }: NewsPhotoGalleryProps) {
  const gallery = photos.slice(startIndex, startIndex + 10)

  if (gallery.length === 0) return null

  return (
    <section aria-labelledby="news-gallery-title" className="news-album">
      <h2 id="news-gallery-title" className="feature-title mb-6 flex flex-wrap items-center justify-center gap-3 min-[701px]:gap-[18px]">
        <AlbumPrints photos={gallery} />
        Фотогалерея
      </h2>
      <div className="news-mosaic" data-count={gallery.length}>
        {gallery.map((photo, index) => (
          <PhotoViewer key={photo.id} photos={photos} index={startIndex + index} className="break-inside-avoid overflow-hidden rounded-[6px] bg-gray-100">
            <ImageWithFallback
              src={photo.fullUrl}
              alt={photo.alt}
              unoptimized
              width={photo.width}
              height={photo.height}
              placeholder={photo.lqip ? 'blur' : 'empty'}
              blurDataURL={photo.lqip}
              className="block w-full h-auto"
            />
          </PhotoViewer>
        ))}
      </div>
    </section>
  )
}
