import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

import { PageIntro, PhotoViewer, PortableTextBody, type PhotoItem } from '@/components'
import { MinistryDirectory } from './components/MinistryDirectory'
import { MinistryNews } from './components/MinistryNews'
import { PhotoGalleryGrid } from './components/PhotoGalleryGrid'
import { MinistryQuote, MinistryTextQuote } from './components/MinistryQuote'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import {
  MINISTRY_BY_SLUG_QUERY,
  MINISTRY_SLUGS_QUERY,
  OTHER_MINISTRIES_QUERY,
  MINISTRY_NEWS_QUERY,
} from './queries'
import { pageUrls, SITE_URL } from '@/lib/site'
import type { SanityMinistry, SanityMinistryLink, SanityNews } from '@/sanity/lib/types'

// ============================================
// Static params for all ministry slugs
export const revalidate = 60 // Revalidate page every 60 seconds

// ============================================
export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(MINISTRY_SLUGS_QUERY)
  return slugs.map((s) => ({ slug: s.slug }))
}

// ============================================
// Dynamic metadata
// ============================================
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const ministry = await client.fetch<SanityMinistry | null>(MINISTRY_BY_SLUG_QUERY, { slug })
  if (!ministry) return { title: 'Служіння не знайдено' }

  return {
    title: `${ministry.title} | Церква «Нове Життя»`,
    description: ministry.shortDescription,
    ...pageUrls(`/ministries/${slug}`),
  }
}

import { jsonLdHtml } from '@/lib/utils'

// ============================================
// PAGE (Server Component)
// ============================================
export default async function MinistryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  const [ministry, otherMinistries, news] = await Promise.all([
    client.fetch<SanityMinistry | null>(MINISTRY_BY_SLUG_QUERY, { slug }),
    client.fetch<SanityMinistryLink[]>(OTHER_MINISTRIES_QUERY, { slug }),
    client.fetch<SanityNews[]>(MINISTRY_NEWS_QUERY, { slug }),
  ])

  if (!ministry) notFound()

  const leaders = (ministry.leaders ?? [])
    .filter((leader) => leader != null)
    .filter((leader) => leader.name?.trim() && leader.slug?.trim())

  // Transform gallery images into lightbox-ready photos (thumb + full + lqip)
  const galleryPhotos: PhotoItem[] = (ministry.gallery ?? []).filter(hasImageAsset).map((img, i) => ({
    id: img._key ?? `${ministry.slug}-${i}`,
    thumbUrl: originalImageUrl(img),
    fullUrl: originalImageUrl(img),
    lqip: img.lqip ?? undefined,
    alt: `Фото — ${ministry.title}`,
    width: img.dimensions?.width ?? 1600,
    height: img.dimensions?.height ?? 1067,
  }))
  const mainPhoto: PhotoItem | null = hasImageAsset(ministry.image) ? {
    id: 'main',
    thumbUrl: originalImageUrl(ministry.image),
    fullUrl: originalImageUrl(ministry.image),
    alt: ministry.title,
    width: ministry.imageDimensions?.width ?? 1200,
    height: ministry.imageDimensions?.height ?? 675,
  } : null
  const viewerPhotos = mainPhoto ? [mainPhoto, ...galleryPhotos] : galleryPhotos

  return (
    <>
      {/* BreadcrumbList JSON-LD (schema-markup skill) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Головна', item: SITE_URL },
              { '@type': 'ListItem', position: 2, name: 'Служіння', item: `${SITE_URL}/ministries` },
              { '@type': 'ListItem', position: 3, name: ministry.title, item: `${SITE_URL}/ministries/${ministry.slug}` },
            ],
          }),
        }}
      />

      <section className="detail-page ministry-detail">
        <div className="container-larexa">
          <PageIntro title={ministry.title} parent={{ label: 'Служіння', href: '/ministries' }} />
        </div>
        <div className="container-larexa ministry-layout">
          {otherMinistries.length > 0 && <MinistryDirectory items={otherMinistries} />}
          <div className="container-larexa ministry-content">
            {/* Ministry Image */}
            {mainPhoto && (
              <div className="relative rounded-xl overflow-hidden mb-8" style={{ aspectRatio: '16 / 9' }}>
                <PhotoViewer photos={viewerPhotos} className="absolute inset-0 h-full">
                  <ImageWithFallback
                    src={mainPhoto.fullUrl}
                    unoptimized
                    alt={ministry.title}
                    fill
                    sizes="(max-width: 999px) 100vw, 70vw"
                    className="object-cover"
                    priority
                  />
                </PhotoViewer>
              </div>
            )}

            {/* Full Description */}
            <div className="ministry-description">
              <PortableTextBody value={ministry.fullDescription} blockquote={MinistryTextQuote} />
            </div>
          </div>

          <div className="container-larexa ministry-sections">
            {/* Bible Quote */}
            <MinistryQuote text={ministry.bibleQuoteText} reference={ministry.bibleQuoteReference} />

            {leaders.length > 0 && (
              <section className="ministry-leaders">
                <h2 className="subheading">
                  {leaders.length === 1 ? 'Відповідальний за служіння' : 'Відповідальні за служіння'}
                </h2>
                <div className="flex flex-wrap justify-center gap-8">
                  {leaders.map(leader => (
                    <Link key={leader._id} href={`/team/${leader.slug}`}>
                      <div className="ministry-portrait">
                        <ImageWithFallback
                          src={hasImageAsset(leader.photo) ? urlFor(leader.photo).width(320).height(320).url() : null}
                          alt={leader.name}
                          fill
                          sizes="144px"
                          className="object-cover"
                        />
                      </div>
                      <h3 className="card-title m-0">{leader.name}</h3>
                      <span className="updates-link"><span>Профіль</span></span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {galleryPhotos.length > 0 && (
              <PhotoGalleryGrid
                photos={galleryPhotos}
                viewerPhotos={viewerPhotos}
                title="Фотогалерея"
                className="mt-10"
              />
            )}
          </div>
        </div>
        <MinistryNews news={news} slug={slug} />
      </section>
    </>
  )
}
