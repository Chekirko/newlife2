'use client'

import Image from 'next/image'
import { useId, useState } from 'react'
import { PhotoViewer } from '@/components/ui/PhotoViewer'
import { TODAY } from '@/lib/history-data'
import { HistoryBranch, Leaf } from './HistoryBranch'
import type { HistoryEvent, HistoryPhoto } from './history'

function Album({ photos }: { photos: HistoryPhoto[] }) {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const available = photos.filter(photo => !failed.includes(photo.id))
  const index = Math.min(selected, available.length - 1)
  const photo = available[index]

  if (!photo) {
    return (
      <figure className="hidden min-[781px]:block">
        <svg aria-hidden="true" className="w-full text-primary-text" viewBox="0 0 400 180">
          <use href="#history-facade" />
        </svg>
        <figcaption>Сучасний Дім молитви. Ілюстрація</figcaption>
      </figure>
    )
  }

  return (
    <figure>
      <PhotoViewer key={photo.id} photos={available} index={index}>
        <Image
          className="archive-photo"
          unoptimized
          src={photo.fullUrl}
          width={photo.width}
          height={photo.height}
          alt={photo.alt}
          onError={() => setFailed(ids => [...ids, photo.id])}
        />
      </PhotoViewer>
      {photo.caption && <figcaption aria-live="polite">{photo.caption}</figcaption>}
      {available.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Вибір фотографії">
          {available.map((item, i) => (
            <button
              type="button"
              key={item.id}
              className="cursor-pointer border-b-[3px] border-transparent pb-1 hover:border-primary-text aria-pressed:border-primary-text"
              aria-label={`Фото ${i + 1} з ${available.length}. ${item.alt}`}
              aria-pressed={i === index}
              onClick={() => setSelected(i)}
            >
              <Image unoptimized src={item.thumbUrl} alt="" width={72} height={50} className="h-[50px] w-[72px] object-cover" />
            </button>
          ))}
        </div>
      )}
    </figure>
  )
}

export function Chronicle({ events }: { events: HistoryEvent[] }) {
  const panelPrefix = useId()
  const [active, setActive] = useState<string | null>(events[0]?._key ?? null)

  return (
    <>
      <Leaf />
      <ol className="chronicle" role="list" style={{ gridTemplateRows: `repeat(${events.length}, auto)` }}>
        {events.map((event, index) => {
          const open = event._key === active
          const id = `${panelPrefix}-${event._key}`
          return (
            <li key={event._key}>
              <div className="entry">
                <HistoryBranch index={index} />
                <h3 className="card-title m-0">
                  <button
                    type="button"
                    className="toggle"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={e => {
                      const button = e.currentTarget
                      setActive(open ? null : event._key)
                      // Closing an earlier album can move this button behind the fixed header.
                      requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest' }))
                    }}
                  >
                    <span className={event.year === TODAY ? 'year today' : 'year'}>{event.year}</span>
                    <span className="subject">{event.title}</span>
                    <span aria-hidden="true" className="font-base text-[28px] font-normal text-primary-text">{open ? '−' : '+'}</span>
                  </button>
                </h3>
                <p id={id} hidden={!open} className="m-0 text-pretty whitespace-pre-line text-gray-700">
                  {event.description}
                </p>
              </div>
              {open && <Album photos={event.photos} />}
            </li>
          )
        })}
      </ol>
    </>
  )
}
