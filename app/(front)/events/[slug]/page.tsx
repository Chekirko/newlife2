import { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { toPlainText } from '@portabletext/react'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import { PortableTextBody } from '@/components'
import { PublicationDetail } from '../../components/PublicationDetail'
import { getSiteSettings } from '@/lib/site-settings'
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
  const [event, settings] = await Promise.all([
    getEvent(slug),
    getSiteSettings(),
  ])

  if (!event) notFound()

  const image = hasImageAsset(event.image) ? event.image : null
  const original = image ? originalImageUrl(image) : null
  const poster = original ? {
    id: event._id,
    thumbUrl: original,
    fullUrl: original,
    alt: event.title,
    width: event.imageDimensions?.width || 1200,
    height: event.imageDimensions?.height || 675,
  } : null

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

      <PublicationDetail
        title={event.title}
        parent={{ label: 'Події', href: '/events', backLabel: 'Повернутися до подій' }}
        cover={poster}
        metadata={
          <>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[1rem] text-gray-700">
              <span className="news-label">{!event.current && 'Архів · '}{badge}</span>
              <time dateTime={event.startDate}>{formatEventDate(event.startDate)}</time>
            </div>
            {location && (
              <p className="mt-3 mb-0 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[1rem] leading-[1.7] text-gray-700">
                <span className="font-medium text-gray-800">Місце</span>
                <span>{atChurch ? `${settings.name}, ${settings.address.full}` : location}</span>
              </p>
            )}
          </>
        }
      >
        <PortableTextBody
          value={event.body?.length ? event.body : event.description?.trim()}
          blockquote={({ children }) => <blockquote>{children}</blockquote>}
        />
      </PublicationDetail>
    </>
  )
}
