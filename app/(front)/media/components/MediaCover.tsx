'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ImagePlaceholder } from '@/components/ui/ImagePlaceholder'
import { getYouTubeThumbnail } from '@/lib/youtube'
import type { MediaCardItem } from './MediaCard'

export function MediaCover({ item, sizes }: { item: MediaCardItem; sizes: string }) {
  const { thumbnailUrl, youtubeId } = item
  const [failed, setFailed] = useState<string[]>([])
  const sources = [thumbnailUrl]
  if (youtubeId) {
    sources.push(getYouTubeThumbnail(youtubeId, 'hq'), getYouTubeThumbnail(youtubeId, 'mq'))
  }
  const src = sources.find((url) => url && !failed.includes(url))
  if (!src) return <ImagePlaceholder className="absolute inset-0" />

  return (
    <Image
      src={src}
      alt={item.title}
      fill
      sizes={sizes}
      quality={90}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      onError={() => setFailed((urls) => [...urls, src])}
    />
  )
}
