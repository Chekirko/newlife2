'use client'

import { useState, type ReactNode } from 'react'
import { ImageLightbox, type PhotoItem } from './ImageLightbox'

interface PhotoViewerProps {
  photos: PhotoItem[]
  index?: number
  children: ReactNode
  className?: string
}

export function PhotoViewer({ photos, index = 0, children, className = '' }: PhotoViewerProps) {
  const [open, setOpen] = useState(false)
  const [failedUrl, setFailedUrl] = useState<string>()
  if (!photos[index]) return <>{children}</>
  const failed = failedUrl === photos[index].thumbUrl

  return (
    <>
      <button
        type="button"
        aria-label={failed ? 'Фото недоступне' : `Відкрити: ${photos[index].alt}`}
        disabled={failed}
        aria-haspopup="dialog"
        onErrorCapture={() => setFailedUrl(photos[index].thumbUrl)}
        className={`block w-full enabled:cursor-zoom-in ${className}`}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && <ImageLightbox photos={photos} initialIndex={index} onClose={() => setOpen(false)} />}
    </>
  )
}
