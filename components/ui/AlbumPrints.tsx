'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { PhotoItem } from './ImageLightbox'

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

export function AlbumPrints({ photos }: { photos: PhotoItem[] }) {
  const prints = [...new Set(photos.map(photo => photo.thumbUrl))].slice(0, 2)
  return (
    <span aria-hidden="true" className="flex items-center h-[55px] max-[701px]:scale-[0.82] empty:hidden">
      {prints.map(src => <AlbumPrint key={src} src={src} />)}
    </span>
  )
}
