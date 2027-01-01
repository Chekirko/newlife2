import Link from 'next/link'
import type { ReactNode } from 'react'
import { PageIntro, PhotoViewer, type PhotoItem } from '@/components'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'

interface PublicationDetailProps {
  title: string
  parent: { label: string; href: string; backLabel: string }
  cover: PhotoItem | null
  photos?: PhotoItem[]
  metadata: ReactNode
  children: ReactNode
  gallery?: ReactNode
}

export function PublicationDetail({
  title, parent, cover, photos, metadata, children, gallery,
}: PublicationDetailProps) {
  return (
    <article className="detail-page news-detail container-larexa pb-12 lg:pb-20">
      <div className={cover ? 'news-lead' : 'mx-auto max-w-3xl'}>
        <div>
          <PageIntro title={title} parent={parent} />
          {metadata}
        </div>
        {cover && (
          <PhotoViewer
            photos={photos ?? [cover]}
            className={`mx-auto overflow-hidden rounded-[6px] ${cover.height > cover.width ? 'news-portrait' : ''}`}
          >
            <ImageWithFallback
              src={cover.fullUrl}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              unoptimized
              className="w-full h-auto"
              priority
            />
          </PhotoViewer>
        )}
      </div>

      <div className="news-body mx-auto max-w-3xl border-t border-gray-300 empty:hidden">
        {children}
      </div>

      {gallery}

      <div className="mt-10 pt-5 border-t border-gray-300">
        <Link
          href={parent.href}
          className="group inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-primary-text"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16l-4-4m0 0l4-4m-4 4h18"
            />
          </svg>
          <span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
            {parent.backLabel}
          </span>
        </Link>
      </div>
    </article>
  )
}
