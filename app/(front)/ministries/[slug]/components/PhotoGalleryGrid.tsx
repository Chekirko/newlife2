'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { PhotoViewer, type PhotoItem } from '@/components'

/**
 * PhotoGalleryGrid — Creative mosaic photo grid for HORIZONTAL images.
 * No empty spaces, all rectangular blocks are horizontal. Clicking a tile opens
 * the shared full-screen ImageLightbox (Esc / ← → / arrows browse the gallery) —
 * same viewer as the /media/photos page.
 *
 * Layout Desktop (3 cols):
 * Row 1: [   Img 1 (span 2)  ] [   Img 2 (span 1)  ]
 * Row 2: [   Img 3 (span 1)  ] [   Img 4 (span 2)  ]
 * Row 3: [ Img 5 ] [ Img 6 ] [ Img 7 ]
 */

export interface PhotoGalleryGridProps {
  photos: PhotoItem[]
  viewerPhotos?: PhotoItem[]
  title?: string
  className?: string
}

// Column spans per tile index (mosaic of up to 7 horizontal images).
const SPANS = [
  'col-span-1 sm:col-span-2 lg:col-span-2',
  'col-span-1 sm:col-span-1 lg:col-span-1',
  'col-span-1 sm:col-span-1 lg:col-span-1',
  'col-span-1 sm:col-span-2 lg:col-span-2',
  'col-span-1 sm:col-span-1 lg:col-span-1',
  'col-span-1 sm:col-span-1 lg:col-span-1',
  'col-span-1 sm:col-span-2 lg:col-span-1',
]

function AlbumPrint({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null

  return (
    <Image
      src={src}
      alt=""
      width={58}
      height={46}
      unoptimized
      onError={() => setFailed(true)}
      className="w-[58px] h-[46px] object-cover border-[3px] border-b-[7px] border-white shadow-[0_1px_5px] shadow-gray-800/25 -rotate-[14deg] even:-ml-[34px] even:rotate-[10deg] even:translate-y-[3px]"
    />
  )
}

export function PhotoGalleryGrid({ photos, viewerPhotos = photos, title, className = '' }: PhotoGalleryGridProps) {

  if (!photos || photos.length === 0) return null

  // Keep the compact mosaic; the viewer includes every photo, plus the main one.
  const gallery = photos.slice(0, 7)
  // Reuse the mosaic's URLs, including when the editor repeats an image.
  const prints = [...new Set(gallery.map(photo => photo.thumbUrl))].slice(0, 2)

  return (
    <div className={className}>
      {title && (
        <h3 className="mb-6 min-[701px]:mb-8 flex flex-wrap items-center justify-center gap-3 min-[701px]:gap-[18px] font-alt text-[29px] min-[701px]:text-[39px] font-semibold italic leading-tight">
          <span aria-hidden="true" className="flex items-center h-[55px] max-[701px]:scale-[0.82] empty:hidden">
            {prints.map(src => <AlbumPrint key={src} src={src} />)}
          </span>
          {title}
        </h3>
      )}

      {/* Grid mapping perfectly to horizontal aspect ratios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-5 auto-rows-[200px] sm:auto-rows-[220px] lg:auto-rows-[260px]">
        {gallery.map((photo, idx) => (
          <PhotoViewer
            key={photo.id}
            photos={viewerPhotos}
            index={viewerPhotos.findIndex((item) => item.id === photo.id)}
            className={`relative rounded-2xl overflow-hidden group shadow-sm bg-gray-100 ${SPANS[idx] ?? ''}`}
          >
            <ImageWithFallback
              src={photo.thumbUrl}
              unoptimized
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw"
              placeholder={photo.lqip ? 'blur' : 'empty'}
              blurDataURL={photo.lqip}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {/* Subtle darkening on hover */}
            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500 ease-out z-10 pointer-events-none" />
          </PhotoViewer>
        ))}
      </div>

    </div>
  )
}
