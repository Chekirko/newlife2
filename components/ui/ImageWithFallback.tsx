'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'
import { ImagePlaceholder } from './ImagePlaceholder'

type Props = Omit<ImageProps, 'src' | 'onError'> & { src: string | null }

export function ImageWithFallback({ src, alt, ...props }: Props) {
  const [failed, setFailed] = useState<string>()
  if (!src || failed === src) {
    return <ImagePlaceholder className={props.fill ? 'absolute inset-0' : 'w-full h-full min-h-48 min-w-48'} />
  }
  return <Image {...props} src={src} alt={alt} onError={() => setFailed(src)} />
}
