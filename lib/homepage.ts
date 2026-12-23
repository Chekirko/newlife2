import { client } from '@/sanity/lib/client'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import { HOMEPAGE_QUERY } from '@/sanity/lib/queries'
import type { HOMEPAGE_QUERYResult } from '@/sanity/lib/sanity.types'
import type { RawMediaItem } from '@/lib/media'
import { HOME_HERO } from '@/lib/home-hero'
import { initialLetter, type LetterProfile, type PastorLetter } from '@/lib/pastor-letter'
import type { TestimonialData } from '@/app/(front)/components/TestimonialsGrid'
import type { FAQItem } from '@/app/(front)/components/FAQSplit'
import type { MinistryItem } from '@/app/(front)/components/Ministries'
import { TESTIMONIALS_FALLBACK } from '@/lib/testimonials-data'

type HeroData = NonNullable<NonNullable<HOMEPAGE_QUERYResult>['hero']>
export type HomeHeroData = typeof HOME_HERO & { image: HeroData['image'] }

/** Use a CMS value when present and non-empty, otherwise `undefined`. */
function opt(value: string | null | undefined): string | undefined {
  return value && value.trim() ? value : undefined
}

export async function getHomepage(): Promise<{
  hero: HomeHeroData
  pastorGreeting: PastorLetter
  greetingProfile: LetterProfile
  testimonials: TestimonialData[]
  faq: FAQItem[]
  whatYouFind: MinistryItem[]
  featuredSermon: RawMediaItem | null
}> {
  const data = await client.fetch<HOMEPAGE_QUERYResult>(
    HOMEPAGE_QUERY,
    {},
    { next: { revalidate: 60 } },
  )

  const hero = data?.hero

  const cmsTestimonials = (data?.testimonials ?? [])
    .filter((t) => t?.quote?.trim() && t.name?.trim())
    // The original demo quotes were also seeded into Sanity.
    .filter((t) => !TESTIMONIALS_FALLBACK.some(example => example.quote === t.quote?.trim()))
    .map((t, i): TestimonialData => ({
      id: String(i),
      quote: t.quote!,
      name: t.name!,
      position: opt(t.position),
      rating: typeof t.rating === 'number' ? t.rating : undefined,
      avatar: t.avatar?.asset?._ref ? urlFor(t.avatar).width(100).height(100).url() : undefined,
    }))

  const cmsFaq = (data?.faq ?? [])
    .filter((f) => f?.question?.trim() && f.answer?.trim())
    .map((f, i): FAQItem => ({
      id: String(i),
      question: f.question!,
      answer: f.answer!,
    }))

  const cmsWhatYouFind = (data?.whatYouFind ?? [])
    .filter((w) => w?.title?.trim() && w.description?.trim())
    .map((w): MinistryItem => ({
      icon: w.icon ?? '',
      title: w.title!,
      description: w.description!,
      image: w.image?.asset?._ref
        ? urlFor(w.image).width(600).height(400).url()
        : undefined,
    }))

  return {
    pastorGreeting: data?.pastorGreeting ?? initialLetter,
    greetingProfile: data?.greetingProfile ?? null,
    hero: {
      preTitle: hero ? opt(hero.preTitle) ?? '' : HOME_HERO.preTitle,
      title: opt(hero?.title) ?? HOME_HERO.title,
      subtitle: hero ? opt(hero.subtitle) ?? '' : HOME_HERO.subtitle,
      buttonText: opt(hero?.buttonText) ?? HOME_HERO.buttonText,
      secondaryButtonText: opt(hero?.secondaryButtonText) ?? HOME_HERO.secondaryButtonText,
      image: hasImageAsset(hero?.image) ? hero.image : null,
    },
    testimonials: cmsTestimonials,
    faq: cmsFaq,
    whatYouFind: cmsWhatYouFind,
    // Manually-picked "Актуальне слово" (a weak ref → may be null if unset/deleted).
    featuredSermon: (data?.featuredSermon as RawMediaItem | null) ?? null,
  }
}
