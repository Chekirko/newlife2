import Link from 'next/link'
import { formatEventDate } from '@/lib/utils'
import type { EVENTS_QUERYResult } from '@/sanity/lib/sanity.types'
import { EventPoster } from '../events/components/EventPoster'

export function ImportantEvent({ event }: { event: NonNullable<EVENTS_QUERYResult['important']> }) {
  if (!event.startDate || !event.title || !event.slug) return null
  return (
    <aside className="important-event" aria-label="Важлива подія">
      <div className="container-larexa">
        <strong>Важливо</strong>
        <time dateTime={event.startDate}>{formatEventDate(event.startDate)}</time>
        <Link href={`/events/${event.slug}`} className="updates-link">
          <span>{event.title}</span>
        </Link>
      </div>
    </aside>
  )
}

export function HomeEvents({ events }: { events: EVENTS_QUERYResult['upcoming'] }) {
  if (!events.length) return null
  const single = events.length === 1
  return (
    <section className="home-events" aria-labelledby="home-events-title">
      <div className="container-larexa">
        <header>
          <span className="section-label section-label-center">Не пропустіть</span>
          <h2 className="section-title" id="home-events-title">
            {single ? 'Найближча подія' : 'Найближчі події'}
          </h2>
        </header>
        <div className="home-posters">
          {events.map(event => {
            const { _id, title, startDate, slug } = event
            if (!title || !startDate || !slug) return null
            return (
              <article key={_id}>
                <EventPoster
                  event={{ ...event, title }}
                  sizes="(max-width: 699px) 28vw, (max-width: 1199px) 33vw, 380px"
                />
                <div>
                  <time dateTime={startDate}>{formatEventDate(startDate)}</time>
                  <h3 className={single ? 'feature-title' : 'card-title'}>
                    <Link href={`/events/${slug}`}>{title}</Link>
                  </h3>
                  {single && (
                    <Link className="updates-link" href={`/events/${slug}`}>
                      <span>Детальніше</span>
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
        <Link className="updates-link home-events-all" href="/events"><span>Усі події</span></Link>
      </div>
    </section>
  )
}
