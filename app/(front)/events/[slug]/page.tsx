import Link from 'next/link'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { toPlainText } from '@portabletext/react'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { PageHero, PhotoViewer, PortableTextBody } from '@/components'
import { getSiteSettings } from '@/lib/site-settings'
import { getPageHeroes } from '@/lib/page-heroes'
import { pageUrls, SITE_URL } from '@/lib/site'
import { formatEventDate, jsonLdHtml } from '@/lib/utils'
import type { SanityEvent } from '@/sanity/lib/types'
import { EVENT_BY_SLUG_QUERY, eventTimeParams } from '../queries'

export const revalidate = 60 // Revalidate page every 60 seconds

const getEvent = cache((slug: string) =>
  client.fetch<(SanityEvent & { current: boolean }) | null>(EVENT_BY_SLUG_QUERY, { slug, ...eventTimeParams() }),
)

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const event = await getEvent(slug)
  if (!event) return { title: 'Подію не знайдено' }

  const plainDescription =
    event.description?.trim() ||
    (event.body && toPlainText(event.body).trim()) ||
    [`${event.title} — ${formatEventDate(event.startDate)}`, event.location?.trim()].filter(Boolean).join(', ')

  return {
    title: `${event.title} | Події | Церква «Нове Життя»`,
    description: plainDescription.slice(0, 160),
    ...pageUrls(`/events/${slug}`),
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [event, settings, heroes] = await Promise.all([
    getEvent(slug),
    getSiteSettings(),
    getPageHeroes(),
  ])

  if (!event) notFound()

  const image = hasImageAsset(event.image) ? event.image : null
  const original = image ? originalImageUrl(image) : null

  // A free-text venue alone does not establish the church's postal address.
  const location = event.location?.trim()
  const atChurch = location === settings.name || location === settings.address.full
  const eventJsonLd =
    event.type === 'подія' && event.current && atChurch
      ? {
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: event.title,
          startDate: event.startDate,
          eventStatus: 'https://schema.org/EventScheduled',
          location: {
            '@type': 'Place',
            name: settings.name,
            address: {
              '@type': 'PostalAddress',
              streetAddress: settings.address.street,
              addressLocality: settings.address.city,
              addressRegion: settings.address.region,
              postalCode: settings.address.postalCode,
              addressCountry: settings.address.country,
            },
          },
          ...(event.description || event.body
            ? {
                description:
                  event.description || (event.body ? toPlainText(event.body) : undefined),
              }
            : {}),
          ...(image ? { image: urlFor(image).width(1600).height(900).url() } : {}),
          organizer: { '@type': 'Organization', name: settings.name, url: SITE_URL },
        }
      : null

  const badge = event.tag || (event.type === 'оголошення' ? 'Оголошення' : 'Подія')

  return (
    <>
      {eventJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(eventJsonLd) }}
        />
      )}

      <PageHero
        title={event.title}
        backgroundImage={heroes.eventsHero}
        breadcrumbs={[
          { label: 'Головна', href: '/' },
          { label: 'Події', href: '/events' },
          { label: event.title },
        ]}
      />

      {/* Content */}
      <section className="py-12 lg:py-20">
        <div className="container-larexa">
          <div className="max-w-3xl mx-auto">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <span className="flex items-center gap-1.5 text-sm text-gray-500">
                <i className="far fa-calendar-alt" />
                {formatEventDate(event.startDate)}
              </span>
              <span className="bg-grad-readable text-white text-xs font-semibold px-3 py-1 rounded">
                {!event.current && 'Архів · '}{badge}
              </span>
              {location && (
                <span className="flex items-center gap-1.5 text-sm text-gray-500">
                  <i className="fas fa-map-marker-alt" />
                  {atChurch ? `${settings.name}, ${settings.address.full}` : location}
                </span>
              )}
            </div>

            {/* Image */}
            {original && (
              <PhotoViewer photos={[{
                id: event._id,
                thumbUrl: original,
                fullUrl: original,
                alt: event.title,
                width: event.imageDimensions?.width || 1200,
                height: event.imageDimensions?.height || 675,
              }]}
                className="relative rounded-xl overflow-hidden mb-8"
              >
                <ImageWithFallback
                  src={original}
                  unoptimized
                  alt={event.title}
                  width={event.imageDimensions?.width || 1200}
                  height={event.imageDimensions?.height || 675}
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="w-full h-auto"
                  priority
                />
              </PhotoViewer>
            )}

            {/* Body */}
            <div className="max-w-none">
              <PortableTextBody value={event.body ?? event.description} />
            </div>

            {/* Back link */}
            <div className="mt-10 pt-8 border-t border-gray-200">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 text-primary-text hover:text-primary-text font-semibold transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16l-4-4m0 0l4-4m-4 4h18"
                  />
                </svg>
                Повернутися до подій
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
