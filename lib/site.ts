import type { Metadata } from 'next'

/**
 * Canonical public origin of the site (no trailing slash).
 *
 * Single source of truth for absolute URLs across the app:
 * `metadataBase`, sitemap, robots, and `item`/`url` fields in JSON-LD.
 *
 * Resolution order:
 * 1. `NEXT_PUBLIC_SITE_URL` — explicit override (set once a custom domain exists).
 * 2. `VERCEL_PROJECT_PRODUCTION_URL` — the stable Vercel production host
 *    (e.g. `newlife2.vercel.app`). Auto-upgrades to the custom domain once attached.
 * 3. `https://newlife.church` — last-resort default for local / non-Vercel builds.
 *
 * Note: only consumed in Server Components (layout metadata, JSON-LD), so the
 * server-only `VERCEL_PROJECT_PRODUCTION_URL` is safe to read here.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://newlife.church')
).replace(/\/+$/, '')

export const defaultOpenGraph = {
  title: 'Церква «Нове Життя»',
  description: 'Євангельська церква в Бориславі',
  siteName: 'Церква «Нове Життя»',
  locale: 'uk_UA',
  type: 'website',
  images: [
    {
      url: '/images/hero-church-1.jpg',
      width: 1920,
      height: 1080,
      alt: 'Церква «Нове Життя», Борислав',
    },
  ],
} satisfies Metadata['openGraph']

export function pageUrls(canonical: string) {
  return {
    alternates: { canonical },
    openGraph: { ...defaultOpenGraph, url: canonical },
  }
}
