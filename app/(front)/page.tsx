import type { Metadata } from 'next'
import { LiveBanner } from '@/components'
import dynamic from 'next/dynamic'
const TestimonialsGrid = dynamic(() => import('./components/TestimonialsGrid').then(m => m.TestimonialsGrid))
const FAQSplit = dynamic(() => import('./components/FAQSplit').then(m => m.FAQSplit))
const ActionBoxFullWidth = dynamic(() => import('./components/ActionBoxFullWidth').then(m => m.ActionBoxFullWidth))
import { HomeHero } from './components/HomeHero'
import { PastorGreeting } from './components/PastorGreeting'
import { OurVision } from './components/OurVision'
import { CommunityLife } from './components/CommunityLife'
import { EventsSlider } from './components/EventsSlider'
import { FeaturedSermon } from './components/FeaturedSermon'
import { client } from '@/sanity/lib/client'
import { ServicePoster, NewsMagazine } from './components/HomeUpdates'
import { NEWS_QUERY } from '@/sanity/lib/queries'
import { EVENTS_QUERY } from './queries'
import { LATEST_SERMON_QUERY } from './media/queries'
import type { SanityEvent } from '@/sanity/lib/types'
import type { NEWS_QUERYResult } from '@/sanity/lib/sanity.types'
import { toMediaCard, type RawMediaItem } from '@/lib/media'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import { pageUrls, SITE_URL } from '@/lib/site'
import { getSiteSettings } from '@/lib/site-settings'
import { getHomepage } from '@/lib/homepage'
import { getLiveVideoId } from '@/lib/live-stream'

// ============================================
// HOMEPAGE - Церква "Нове Життя"
// Using actual Larexa components
// ============================================

import { formatEventDate, jsonLdHtml, startOfKyivDay } from '@/lib/utils'

export const metadata: Metadata = {
  ...pageUrls('/'),
}

export const revalidate = 60 // Revalidate page every 60 seconds

export default async function HomePage() {
  // Fetch news, events, site settings and homepage content from Sanity.
  // Homepage events: type "подія" hides after its own day (startDate >= start of today),
  // type "оголошення" stays until activeUntil/startDate >= now — see EVENTS_QUERY.
  const _now = new Date()
  const eventParams = {
    now: _now.toISOString(),
    today: startOfKyivDay(_now),
  }
  const [newsRaw, eventsRaw, settings, homepage, latestSermonRaw] = await Promise.all([
    client.fetch<NEWS_QUERYResult>(NEWS_QUERY),
    client.fetch<SanityEvent[]>(EVENTS_QUERY, eventParams),
    getSiteSettings(),
    getHomepage(),
    client.fetch<RawMediaItem | null>(LATEST_SERMON_QUERY),
  ])

  // "Актуальне слово": the manually-picked sermon (homepage.featuredSermon) wins;
  // otherwise fall back to the newest sermon. Null → section is hidden.
  const sermonRaw = homepage.featuredSermon ?? latestSermonRaw
  const featuredSermon = sermonRaw ? toMediaCard(sermonRaw) : null
  const hasFaq = homepage.faq.length > 0

  // Live banner: auto-detect whether the configured YouTube channel is live now
  // (same cached check as /media → shared fetch, no extra quota). Null when no
  // channel/key is configured, so nothing renders.
  const liveVideoId = settings.liveStream
    ? await getLiveVideoId(settings.liveStream.channelId)
    : null

  const eventsData = eventsRaw.map((e) => ({
    _id: e._id,
    title: e.title,
    slug: e.slug,
    image: hasImageAsset(e.image) ? urlFor(e.image).width(800).height(533).url() : null,
    date: formatEventDate(e.startDate),
    tag: e.tag,
    description: e.description ?? '',
  }))

  const churchJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Church',
        '@id': `${SITE_URL}/#church`,
        name: settings.name,
        legalName: settings.legalName,
        url: SITE_URL,
        email: settings.email,
        telephone: settings.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address.street,
          addressLocality: settings.address.city,
          addressRegion: settings.address.region,
          postalCode: settings.address.postalCode,
          addressCountry: settings.address.country,
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: settings.geo.lat,
          longitude: settings.geo.lng,
        },
        sameAs: settings.sameAs,
        ...(settings.openingHours.length > 0 && {
          openingHoursSpecification: settings.openingHours.map((h) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: h.dayOfWeek,
            opens: h.opens,
            closes: h.closes,
          })),
        }),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: settings.name,
        inLanguage: 'uk',
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(churchJsonLd) }}
      />

      <HomeHero hero={homepage.hero} />

      {/* LIVE BANNER — directly under the hero, only while the channel is live */}
      {liveVideoId && settings.liveStream && (
        <LiveBanner videoId={liveVideoId} label={settings.liveStream.label || 'Пряма трансляція'} />
      )}

      {/* EVENTS - EventsSlider (під Hero) */}
      {eventsData.length > 0 && (
        <EventsSlider
          preTitle="Не пропустіть"
          title="Найближчі події"
          description="Анонси подій та заходів нашої церкви"
          events={eventsData}
          className="bg-gray-100"
        />
      )}

      {/* OUR VISION - Before Pastor Greeting */}
      <OurVision vision={homepage.ourVision} />

      <PastorGreeting letter={homepage.pastorGreeting} profile={homepage.greetingProfile} />

      <ServicePoster
        copy={homepage.servicePoster}
        services={settings.services}
        address={settings.address}
      />

      <CommunityLife blocks={homepage.communityLife} />

      <NewsMagazine copy={homepage.newsMagazine} news={newsRaw} />

      {/* TESTIMONIALS - TestimonialsGrid з Larexa */}
      {homepage.testimonials.length > 0 && (
        <TestimonialsGrid
          preTitle="Свідчення"
          title="Що кажуть наші члени"
          testimonials={homepage.testimonials}
          columns={2}
          className="py-16 lg:py-24 bg-gray-100"
        />
      )}

      {/* ACTUAL WORD - «Актуальне слово» (ручний вибір у Studio або найновіша) */}
      {hasFaq && featuredSermon && <FeaturedSermon sermon={featuredSermon} />}

      {/* CONNECT CTA - ActionBoxFullWidth з Larexa (has subtitle and multiple buttons) */}
      <ActionBoxFullWidth
        title="Готові зробити наступний крок?"
        subtitle="Ми будемо раді познайомитися з вами особисто. Заплануйте свій перший візит або зв'яжіться з нами."
        buttonText="Запланувати візит"
        buttonHref="/contact"
        secondaryButtonText="Дізнатися більше"
        secondaryButtonHref="/about"
        isGradient={hasFaq || !!featuredSermon}
        className="py-16 lg:py-20"
      />

      {/* Keep a light section between the invitation and the green footer. */}
      {!hasFaq && featuredSermon && <FeaturedSermon sermon={featuredSermon} />}
      <FAQSplit
        title="Часті запитання"
        description="Ми розуміємо, що перший візит до нової церкви може викликати питання. Ось відповіді на найпоширеніші з них."
        items={homepage.faq}
        contactTitle="Залишились питання?"
        contactDescription="Не знайшли відповідь? Зв'яжіться з нами, і ми з радістю допоможемо!"
        contactButtonText="Зв'язатися"
        contactButtonHref="/contact"
        className="py-16 lg:py-24"
      />
    </>
  )
}

