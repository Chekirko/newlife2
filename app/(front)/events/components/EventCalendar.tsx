import Link from 'next/link'
import { ImagePlaceholder } from '@/components/ui/ImagePlaceholder'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { PhotoViewer } from '@/components/ui/PhotoViewer'
import { EVENT_TIME_ZONE, formatEventDate } from '@/lib/utils'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import type { SanityEvent } from '@/sanity/lib/types'

export type CalendarEvent = Omit<SanityEvent, 'activeUntil' | 'body'> & { current: boolean }

const kyiv = { timeZone: EVENT_TIME_ZONE }
const month = new Intl.DateTimeFormat('uk-UA', { ...kyiv, month: 'long' })
const year = new Intl.DateTimeFormat('uk-UA', { ...kyiv, year: 'numeric' })
const day = new Intl.DateTimeFormat('uk-UA', { ...kyiv, day: '2-digit' })
const weekday = new Intl.DateTimeFormat('uk-UA', { ...kyiv, weekday: 'long' })
const time = new Intl.DateTimeFormat('uk-UA', { ...kyiv, hour: '2-digit', minute: '2-digit' })

function Poster({ event, featured }: { event: CalendarEvent; featured: boolean }) {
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
        sizes={featured ? '(max-width: 699px) 100vw, (max-width: 1200px) 44vw, 520px' : '(max-width: 699px) 100vw, 250px'}
        className="object-contain"
      />
    </PhotoViewer>
  )
}

function Entry({ event, featured = false }: { event: CalendarEvent; featured?: boolean }) {
  const { title, slug, startDate, description, location } = event
  const date = new Date(startDate)
  const badge = event.tag || (event.type === 'оголошення' ? 'Оголошення' : 'Подія')
  const Heading = featured ? 'h2' : 'h4'
  return (
    <article className={featured ? 'event-lead' : 'event-row'}>
      {!featured && (
        <time dateTime={startDate} className="event-day" aria-label={formatEventDate(startDate)}>
          <b>{day.format(date)}</b>
          <span>{weekday.format(date)}</span>
          <strong>{time.format(date)}</strong>
        </time>
      )}
      <div className="event-copy">
        {featured ? (
          <>
            <div className="section-label">Найближча подія</div>
            <div className="event-when">
              <time dateTime={startDate}>{formatEventDate(startDate)}</time>
              <span>{badge}</span>
            </div>
          </>
        ) : (
          <div className="event-kind">{!event.current && 'Архів · '}{badge}</div>
        )}
        <Heading className={featured ? 'feature-title' : 'subheading'}>
          <Link href={`/events/${slug}`}>{title}</Link>
        </Heading>
        {featured && location?.trim() && (
          <div className="event-venue"><i className="fas fa-map-marker-alt" aria-hidden="true" /> {location}</div>
        )}
        {description?.trim() && <p>{description}</p>}
        <Link href={`/events/${slug}`} className="event-action" aria-label={`Детальніше — ${title}`}>
          <span>Детальніше</span> <span aria-hidden="true">→</span>
        </Link>
      </div>
      <Poster event={event} featured={featured} />
    </article>
  )
}

function CalendarGroup({ entries, title, archiveHref }: {
  entries: CalendarEvent[]
  title: string
  archiveHref?: string | null
}) {
  if (!entries.length) return null
  const months = new Map<string, CalendarEvent[]>()
  for (const entry of entries) {
    const date = new Date(entry.startDate)
    const key = `${month.format(date)} ${year.format(date)}`
    if (!months.has(key)) months.set(key, [])
    months.get(key)!.push(entry)
  }

  return (
    <div className="event-group" id={entries[0].current ? undefined : 'archive'}>
      <div className="event-group-title">
        <h2 className="feature-title">{title}</h2>
        {archiveHref && (
          <Link href={archiveHref} className="event-action">
            <span>До архіву</span> <span aria-hidden="true">↓</span>
          </Link>
        )}
      </div>
      {Array.from(months, ([key, items]) => {
        const [name, number] = key.split(' ')
        return (
          <div key={key} className="event-month">
            <h3 className="subheading">{name} <small>{number}</small></h3>
            <div>{items.map(event => <Entry key={event._id} event={event} />)}</div>
          </div>
        )
      })}
    </div>
  )
}

export function EventCalendar({ events, featuredId, archiveHref }: {
  events: CalendarEvent[]
  featuredId: string | null
  archiveHref: string | null
}) {
  const featured = events.find(event => event.current && event._id === featuredId)
  const current = events.filter(event => event.current && event !== featured)
  const archive = events.filter(event => !event.current)
  return (
    <>
      {featured && <Entry featured event={featured} />}
      <CalendarGroup entries={current} title={featured ? 'Далі в календарі' : 'Календар'} archiveHref={archiveHref} />
      <CalendarGroup entries={archive} title="Архів" />
    </>
  )
}
