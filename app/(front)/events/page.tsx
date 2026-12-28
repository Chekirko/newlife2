import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { redirect } from 'next/navigation'
import { listPagination, type ListPageProps } from '@/lib/pagination'
import Link from 'next/link'
import { PageHero } from '@/components'
import { client } from '@/sanity/lib/client'
import type { EVENTS_SUMMARY_QUERYResult } from '@/sanity/lib/sanity.types'
import { getPageHeroes } from '@/lib/page-heroes'
import { EVENTS_PAGINATED_QUERY, EVENTS_SUMMARY_QUERY, eventTimeParams } from './queries'
import { EventCalendar, type CalendarEvent } from './components/EventCalendar'
import { EventsPagination, eventsHref } from './components/EventsPagination'

export const revalidate = 60 // Revalidate page every 60 seconds

export async function generateMetadata({ searchParams }: ListPageProps): Promise<Metadata> {
  const { canonical } = listPagination('/events', await searchParams)
  return {
    title: 'Події | Церква «Нове Життя»',
    description: 'Події, заходи та оголошення церкви «Нове Життя» у Бориславі.',
    ...pageUrls(canonical),
  }
}

const ITEMS_PER_PAGE = 6

export default async function EventsPage({ searchParams }: ListPageProps) {
  const { currentPage, firstPage } = listPagination('/events', await searchParams)
  const start = (currentPage - 1) * ITEMS_PER_PAGE
  const time = eventTimeParams()
  const [summary, heroes] = await Promise.all([
    client.fetch<EVENTS_SUMMARY_QUERYResult>(EVENTS_SUMMARY_QUERY, time),
    getPageHeroes(),
  ])
  if (currentPage > 1 && start >= summary.total) redirect(firstPage)

  const events = await client.fetch<CalendarEvent[]>(EVENTS_PAGINATED_QUERY, {
    ...time, featuredId: summary.featuredId, start, end: start + ITEMS_PER_PAGE,
  })
  if (currentPage > 1 && !events.length) redirect(firstPage)

  const archivePage = Math.floor(summary.current / ITEMS_PER_PAGE) + 1
  const archiveHref = summary.current < summary.total
    ? `${archivePage === currentPage ? '' : eventsHref(archivePage)}#archive`
    : null

  return (
    <>
      {/* Hero */}
      <PageHero
        title="Події"
        backgroundImage={heroes.eventsHero}
        breadcrumbs={[
          { label: 'Головна', href: '/' },
          { label: 'Події' },
        ]}
      />

      <div id="events-list" className="container-larexa events-list">
        {events.length ? (
          <EventCalendar
            events={events}
            featuredId={currentPage === 1 ? summary.featuredId : null}
            archiveHref={archiveHref}
          />
        ) : (
          <div className="text-center py-20">
            <i className="far fa-calendar-alt text-5xl text-gray-300 mb-4 block" aria-hidden="true" />
            <h2 className="card-title mb-2">Подій не знайдено</h2>
            <p>Скоро тут зʼявляться нові події та оголошення.</p>
          </div>
        )}

        <EventsPagination currentPage={currentPage} totalPages={Math.ceil(summary.total / ITEMS_PER_PAGE)} />

        <div className="events-invite">
          <div>
            <h2 className="card-title mb-1.5">Запрошуєте на подію?</h2>
            <p className="text-gray-700">Хочете додати подію чи оголошення — напишіть нам!</p>
          </div>
          <Link href="/contact" className="event-action">
            <span>Написати нам</span> <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </>
  )
}
