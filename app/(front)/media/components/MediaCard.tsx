'use client'

import { useId } from 'react'
import { MediaCover } from './MediaCover'

export interface MediaCardItem {
  _id: string
  title: string
  category: string
  youtubeId: string | null
  thumbnailUrl: string | null
  date: string
  speaker: string | null
  scripture: string | null
  description: string | null
  tags: string[] | null
}

interface MediaCardProps {
  item: MediaCardItem
  showCategory?: boolean
  onPlay: (item: MediaCardItem) => void
}

export function MediaCard({ item, showCategory = true, onPlay }: MediaCardProps) {
  const titleId = useId()
  const unavailableId = useId()
  return (
    <article className="media-card relative min-w-0">
      <div className="relative aspect-video overflow-hidden rounded-[6px] bg-gray-100">
        <MediaCover
          item={item}
          sizes="(min-width: 1200px) 374px, (min-width: 992px) 31vw, (min-width: 576px) 48vw, 100vw"
        />
        {item.youtubeId && (
          <span className="media-play" aria-hidden="true">
            <i className="fas fa-play" />
          </span>
        )}
      </div>
      <div className="mt-3 sm:mt-4">
        {((showCategory && item.category) || item.date) && (
          <p className="media-byline">
            {showCategory && item.category && <span className="font-semibold text-primary-text first-letter:uppercase">{item.category}</span>}
            {item.date && <span>{item.date}</span>}
          </p>
        )}
        <h2 id={titleId} className="card-title">{item.title}</h2>
        {item.speaker && <p>{item.speaker}</p>}
        {item.description && <p>{item.description}</p>}
        {!!item.tags?.length && <p className="media-tags">{item.tags.join(' · ')}</p>}
        {!item.youtubeId && <p id={unavailableId} className="font-semibold">Відео недоступне</p>}
      </div>
      <button
        type="button"
        aria-labelledby={titleId}
        aria-haspopup={item.youtubeId ? 'dialog' : undefined}
        aria-disabled={!item.youtubeId}
        aria-describedby={item.youtubeId ? undefined : unavailableId}
        onClick={() => item.youtubeId && onPlay(item)}
        className="absolute inset-0 aria-disabled:cursor-default"
      />
    </article>
  )
}
