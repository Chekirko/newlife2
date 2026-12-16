import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { redirect } from 'next/navigation'
import { listPagination, type ListPageProps } from '@/lib/pagination'
import Link from 'next/link'
import { PageHero } from '@/components'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import { getPageHeroes } from '@/lib/page-heroes'
import { formatEventDate } from '@/lib/utils'
import type { SanityEvent } from '@/sanity/lib/types'
import {
  EVENTS_PAGINATED_QUERY,
  EVENTS_COUNT_QUERY,
  EVENTS_RECENT_QUERY,
  eventTimeParams,
} from './queries'
import { EventCard } from './components/EventCard'
import { EventsPagination } from './components/EventsPagination'
import { SidebarRecentEvents } from './components/SidebarRecentEvents'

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

interface RecentEventTransformed {
  _id: string
  title: string
  slug: string
  startDate: string
  imageUrl: string | null
}

export default async function EventsPage({ searchParams }: ListPageProps) {
  const { currentPage, firstPage } = listPagination('/events', await searchParams)
  const start = (currentPage - 1) * ITEMS_PER_PAGE
  const end = start + ITEMS_PER_PAGE
  const count = client.fetch<number>(EVENTS_COUNT_QUERY)
  if (currentPage > 1 && start >= await count) redirect(firstPage)

  const time = eventTimeParams()
  const [eventsRaw, totalCount, recentRaw, heroes] = await Promise.all([
    client.fetch<(SanityEvent & { current: boolean })[]>(EVENTS_PAGINATED_QUERY, { start, end, ...time }),
    count,
    client.fetch<
      Array<{ _id: string; title: string; slug: string; startDate: string; image: unknown }>
    >(EVENTS_RECENT_QUERY, time),
    getPageHeroes(),
  ])

  if (currentPage > 1 && !eventsRaw.length) redirect(firstPage)
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  const otherEvents = recentRaw.filter(e => !eventsRaw.some(item => item._id === e._id))
  const recentEvents: RecentEventTransformed[] = otherEvents.map((e) => ({
    _id: e._id,
    title: e.title,
    slug: e.slug,
    startDate: e.startDate,
    imageUrl: hasImageAsset(e.image)
      ? urlFor(e.image).width(140).height(140).url()
      : null,
  }))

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

      {/* Content + Sidebar */}
      <section className="pb-0">
        <div className="container-larexa">
          <div className="flex flex-wrap -mx-4">
            {/* -------- MAIN CONTENT -------- */}
            <div className="w-full md:w-3/4 px-4">
              {eventsRaw.length > 0 ? (
                <div className="columns-1 sm:columns-2 gap-6 mb-8">
                {eventsRaw.map((e) => (
                  <EventCard
                    key={e._id}
                    title={e.title}
                    slug={e.slug}
                    date={formatEventDate(e.startDate)}
                    archived={!e.current}
                    type={e.type}
                    tag={e.tag}
                    description={e.description}
                    imageUrl={
                      hasImageAsset(e.image)
                        ? urlFor(e.image).ignoreImageParams().width(900).fit('max').auto('format').url()
                        : null
                    }
                    imageDimensions={e.imageDimensions}
                  />
                ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <i className="far fa-calendar-alt text-5xl text-gray-300 mb-4 block" />
                  <h2 className="text-xl font-semibold text-gray-700 mb-2">
                    Подій не знайдено
                  </h2>
                  <p className="text-gray-500">Скоро тут зʼявляться нові події та оголошення.</p>
                </div>
              )}

              <EventsPagination currentPage={currentPage} totalPages={totalPages} />
            </div>

            {/* -------- SIDEBAR -------- */}
            <aside className="w-full md:w-1/4 px-4 mb-8 md:mb-0">
              <SidebarRecentEvents events={recentEvents} />

              {/* CTA box */}
              <div
                className="bg-grad-readable rounded-xl p-6 text-white text-center"
              >
                <h2 className="text-white font-bold text-lg mb-2">Запрошуєте на подію?</h2>
                <p className="text-white text-sm mb-4">
                  Хочете додати подію чи оголошення — напишіть нам!
                </p>
                <Link
                  href="/contact"
                  className="inline-block bg-white text-gray-800 font-semibold text-sm px-5 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Написати нам
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
