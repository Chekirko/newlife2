// Section backgrounds only. Detail pages use the image on the record itself.
import { client } from '@/sanity/lib/client'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import { PAGE_HEROES_QUERY } from '@/sanity/lib/queries'
import type { PAGE_HEROES_QUERYResult } from '@/sanity/lib/sanity.types'

// Field name -> static fallback (the value each page used before the CMS field).
const FALLBACKS = {
  newsHero: '/images/ministries-hero.jpg',
  eventsHero: '/images/hero-church-3.jpg',
  ministriesHero: '/images/ministries-hero.jpg',
  teamHero: '/images/team.jpg',
  historyHero: '/images/ministries-hero.jpg',
  contactHero: '/images/hero-church-2.jpg',
  aboutHero: '/images/ministries-hero.jpg',
  mediaHero: '/images/ministries-hero.jpg',
} as const

type PageHeroKey = keyof typeof FALLBACKS

export async function getPageHeroes(): Promise<Record<PageHeroKey, string>> {
  const data = await client.fetch<PAGE_HEROES_QUERYResult>(
    PAGE_HEROES_QUERY,
    {},
    { next: { revalidate: 60 } },
  )

  const result = {} as Record<PageHeroKey, string>
  for (const key of Object.keys(FALLBACKS) as PageHeroKey[]) {
    const image = data?.[key]
    result[key] = hasImageAsset(image)
      ? urlFor(image).width(1600).height(900).url()
      : FALLBACKS[key]
  }
  return result
}
