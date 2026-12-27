import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components'
import { Beliefs } from './Beliefs'
import { AboutWithStats } from '../components/AboutWithStats'
import { getPageHeroes } from '@/lib/page-heroes'
import { getSiteSettings } from '@/lib/site-settings'
import { getAboutPage } from '@/lib/about'
import { defaultOpenGraph, SITE_URL } from '@/lib/site'
import { jsonLdHtml } from '@/lib/utils'
import { BeliefSymbol } from '@/components/BeliefSymbol'
import { getBeliefSymbol } from '@/lib/belief-symbols'
import type { AboutValueIcon } from '@/lib/about-data'

const valueSymbols: Record<AboutValueIcon, string> = {
  heart: 'M32 57C21 49 5 39 5 25C5 11 22 6 32 21C42 6 59 11 59 25C59 39 43 49 32 57ZM11 26Q10 19 18 18M32 47V27M25 34H39M32 3V12M21 4L24 10M43 4L40 10',
  book: getBeliefSymbol('', 'book').path,
  spirit: getBeliefSymbol('', 'dove').path,
  community: 'M32 9a8 8 0 1 1 0 16a8 8 0 1 1 0-16M14 19a6 6 0 1 1 0 12a6 6 0 1 1 0-12M50 19a6 6 0 1 1 0 12a6 6 0 1 1 0-12M17 51V45a15 15 0 0 1 30 0V51ZM19 36Q3 32 3 47H13M45 36Q61 32 61 47H51M24 51V43M40 51V43M22 56H42',
  mercy: 'M5 38H16Q22 30 33 34L43 38Q46 43 40 44L28 42M45 40L55 34Q62 31 61 38L42 53Q38 56 32 55L15 51H5ZM15 38V51M34 30Q33 20 41 12M36 21Q34 7 52 6Q50 22 36 21ZM33 25Q18 25 17 11Q32 12 33 25ZM24 17L33 25',
  mission: 'M32 8a24 24 0 1 1 0 48a24 24 0 1 1 0-48M32 8C17 19 17 45 32 56C47 45 47 19 32 8ZM8 32H56M13 18Q32 27 51 18M13 46Q32 37 51 46M32 8V56M32 2V5M32 59V62M2 32H5M59 32H62',
}

export const metadata: Metadata = {
  title: 'Про нас | Церква «Нове Життя»',
  description:
    'Історія, місія, цінності та віровчення церкви «Нове Життя» у Бориславі — частини УЦХВЄ. Дізнайтеся, у що ми віримо і чого очікувати на богослужінні.',
  alternates: { canonical: '/about' },
  openGraph: {
    ...defaultOpenGraph,
    title: 'Про нас — Церква «Нове Життя»',
    description: 'Хто ми, наша історія, цінності та у що ми віримо.',
    url: `${SITE_URL}/about`,
  },
}

export const revalidate = 60

export default async function AboutPage() {
  const [heroes, settings, about] = await Promise.all([
    getPageHeroes(),
    getSiteSettings(),
    getAboutPage(),
  ])

  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `Про нас — ${settings.name}`,
    url: `${SITE_URL}/about`,
    description:
      'Історія, місія, цінності та віровчення церкви «Нове Життя» у Бориславі.',
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website` },
    about: { '@type': 'Church', '@id': `${SITE_URL}/#church`, name: settings.name },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Головна', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Про нас', item: `${SITE_URL}/about` },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(aboutJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />

      <PageHero
        title={about.heroTitle}
        backgroundImage={heroes.aboutHero}
        breadcrumbs={[{ label: 'Головна', href: '/' }, { label: 'Про нас' }]}
      />

      {/* WHO WE ARE + MISSION */}
      <section className="py-16 lg:py-24">
        <div className="container-larexa max-w-4xl">
          <div className="text-center">
            <span className="section-label section-label-center">
              {about.whoWeAre.preTitle}
            </span>
            <h2 className="section-title mb-4">
              {about.whoWeAre.heading}
            </h2>
            <p className="section-intro mb-6">
              {about.whoWeAre.denomination}
            </p>
            <div className="bg-grad-readable rounded-2xl p-8 lg:p-10 text-white">
              <span className="block text-base mb-2">{about.whoWeAre.missionLabel}</span>
              <p className="text-xl lg:text-2xl font-semibold leading-snug m-0">
                {about.whoWeAre.mission}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HISTORY */}
      <section className="py-16 lg:py-24 bg-gray-100">
        <div className="container-larexa max-w-4xl">
          <div className="text-center mb-10">
            <span className="section-label section-label-center">
              {about.history.preTitle}
            </span>
            <h2 className="section-title">
              {about.history.title}
            </h2>
          </div>
          <div className="space-y-5">
            {about.history.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-gray-600 text-lg leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/history"
              className="inline-flex items-center gap-2 text-primary-text font-semibold hover:gap-3 transition-all"
            >
              Повна хронологія церкви
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <Beliefs beliefs={about.beliefs} />

      <section className="py-16 lg:py-24 bg-gray-100" aria-labelledby="values-title">
        <div className="container-larexa">
          <div className="mx-auto max-w-3xl text-center mb-8 lg:mb-12">
            <span className="section-label section-label-center">{about.values.preTitle}</span>
            <h2 id="values-title" className="section-title mb-4">{about.values.title}</h2>
            <p className="section-intro mb-0">{about.values.description}</p>
          </div>
          <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {about.values.items.map(({ iconKey, title, text }, index) => (
              <li key={index} className="bg-grad-readable all-text-white rounded-lg border border-transparent p-6 lg:p-8">
                <div className="mb-5 flex items-center gap-5">
                  <BeliefSymbol path={valueSymbols[iconKey]} />
                  <span aria-hidden="true" className="flex-1 border-t border-current/25" />
                  <span aria-hidden="true" className="font-alt text-xl italic tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="subheading mb-3">{title}</h3>
                <p className="m-0 text-[16px] leading-relaxed text-pretty wrap-anywhere">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* WHAT TO EXPECT */}
      <section className="py-16 lg:py-24">
        <div className="container-larexa">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="section-label section-label-center">
              {about.whatToExpect.preTitle}
            </span>
            <h2 className="section-title mb-4">
              {about.whatToExpect.title}
            </h2>
            <p className="section-intro">
              {about.whatToExpect.description}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {about.whatToExpect.items.map((item) => (
              <div key={item.title} className="flex gap-4 items-start">
                <div className="shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <i className={`${item.icon} text-primary-text text-lg`} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="card-title mb-1">{item.title}</h3>
                  <p className="text-gray-600 text-base leading-relaxed m-0">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/contact" className="btn btn-grad">
              {about.whatToExpect.ctaText}
            </Link>
          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section className="py-16 lg:py-24 bg-gray-100">
        <div className="container-larexa max-w-3xl text-center">
          <span className="section-label section-label-center">
            {about.leadership.preTitle}
          </span>
          <h2 className="section-title mb-4">
            {about.leadership.title}
          </h2>
          <p className="section-intro mb-6">
            {about.leadership.intro}
          </p>
          <Link href="/team" className="btn btn-outline-grad">
            {about.leadership.ctaText}
          </Link>
        </div>
      </section>

      {/* STATS (moved here from the homepage) */}
      <AboutWithStats
        preTitle={about.stats.preTitle}
        title={about.stats.title}
        description={about.stats.description}
        stats={about.stats.items}
        className="@container py-16 lg:py-24"
      />

      {/* CTA */}
      <section className="py-16 lg:py-20">
        <div className="container-larexa">
          <div
            className="bg-grad-readable rounded-2xl p-10 lg:p-14 text-center text-white"
          >
            <h2 className="section-title text-white mb-4">{about.finalCta.title}</h2>
            <p className="section-intro text-white mb-8 max-w-2xl mx-auto">
              {about.finalCta.text}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/contact" className="btn btn-white">
                {about.finalCta.primaryText}
              </Link>
              <Link href="/ministries" className="btn btn-outline-white">
                {about.finalCta.secondaryText}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
