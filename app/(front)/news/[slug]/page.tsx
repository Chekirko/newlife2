import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { toPlainText } from '@portabletext/react'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { getSiteSettings } from '@/lib/site-settings'
import { pageUrls, SITE_URL } from '@/lib/site'
import { PageIntro, PhotoViewer, PortableTextBody, type PhotoItem } from '@/components'
import type { SanityNews } from '@/sanity/lib/types'
import { defineQuery } from 'next-sanity'
import { jsonLdHtml } from '@/lib/utils'
import { NewsPhotoGallery } from './components/NewsPhotoGallery'

export const revalidate = 60 // Revalidate page every 60 seconds

const NEWS_BY_SLUG_QUERY = defineQuery(`
  *[_type == "news" && slug.current == $slug][0] {
    _id,
    _updatedAt,
    title,
    "slug": slug.current,
    publishedAt,
    mainCategory,
    categories,
    text,
    body[_type != "image" || defined(asset->url)]{ ..., _type == "image" => { ..., "dimensions": asset->metadata.dimensions } },
    "image": select(defined(image.asset->url) => image),
    "imageDimensions": image.asset->metadata.dimensions,
    gallery[defined(asset->url)][0...10]{
      _key,
      asset,
      alt,
      "lqip": asset->metadata.lqip,
      "dimensions": asset->metadata.dimensions
    }
  }
`)

import { formatDate } from '@/lib/utils'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const news = await client.fetch<SanityNews | null>(NEWS_BY_SLUG_QUERY, { slug })
  if (!news) return { title: 'Новину не знайдено' }

  return {
    title: `${news.title} | Новини | Церква «Нове Життя»`,
    description: news.text?.substring(0, 160),
    ...pageUrls(`/news/${slug}`),
  }
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [news, settings] = await Promise.all([
    client.fetch<SanityNews | null>(NEWS_BY_SLUG_QUERY, { slug }),
    getSiteSettings(),
  ])

  if (!news) notFound()

  const galleryPhotos: PhotoItem[] = (news.gallery ?? []).flatMap((photo, index) => {
    if (!hasImageAsset(photo)) return []
    const { width, height } = photo.dimensions ?? {}
    if (!width || !height) return []
    const original = originalImageUrl(photo)
    return [{
      id: photo._key ?? `gallery-${index}`,
      thumbUrl: original,
      fullUrl: original,
      alt: photo.alt?.trim() || `${news.title} — фото ${index + 1}`,
      width,
      height,
      lqip: photo.lqip ?? undefined,
    }]
  }).slice(0, 10)
  const image = hasImageAsset(news.image) ? news.image : null
  const mainPhoto: PhotoItem | null = image ? {
    id: 'main',
    thumbUrl: originalImageUrl(image),
    fullUrl: originalImageUrl(image),
    alt: news.title,
    width: news.imageDimensions?.width ?? 1200,
    height: news.imageDimensions?.height ?? 675,
  } : null
  const photos = mainPhoto ? [mainPhoto, ...galleryPhotos] : galleryPhotos

  const articleUrl = `${SITE_URL}/news/${news.slug}`
  const articleImage = image
    ? urlFor(image).width(1200).height(675).url()
    : undefined
  const articleDescription =
    news.text?.trim() || (news.body ? toPlainText(news.body).slice(0, 160) : undefined)

  // NewsArticle JSON-LD (schema-markup skill)
  const newsArticleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: news.title,
    datePublished: news.publishedAt,
    dateModified: news._updatedAt || news.publishedAt,
    ...(articleImage ? { image: [articleImage] } : {}),
    ...(articleDescription ? { description: articleDescription } : {}),
    ...(news.mainCategory ? { articleSection: news.mainCategory } : {}),
    author: { '@type': 'Organization', name: settings.name, url: SITE_URL },
    publisher: { '@type': 'Organization', name: settings.name, url: SITE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
  }

  // BreadcrumbList JSON-LD (schema-markup skill)
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Головна', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Новини', item: `${SITE_URL}/news` },
      { '@type': 'ListItem', position: 3, name: news.title, item: articleUrl },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(newsArticleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />

      <article className="detail-page news-detail container-larexa pb-12 lg:pb-20">
        <div className={mainPhoto ? 'news-lead' : 'mx-auto max-w-3xl'}>
          <div>
            <PageIntro title={news.title} parent={{ label: 'Новини', href: '/news' }} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[1rem] text-gray-700">
              {news.mainCategory && (
                <Link
                  href={`/news?category=${encodeURIComponent(news.mainCategory)}`}
                  className="news-label underline-offset-4 hover:underline focus-visible:underline"
                >
                  {news.mainCategory}
                </Link>
              )}
              <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
            </div>
            {!!news.categories?.length && (
              <p className="mt-3 mb-0 text-base leading-[1.7] text-gray-700">
                <span className="mr-3 font-medium text-gray-800">Теми</span>
                {news.categories.join(' · ')}
              </p>
            )}
          </div>
          {mainPhoto && (
            <PhotoViewer
              photos={photos}
              className={`mx-auto overflow-hidden rounded-[6px] ${mainPhoto.height > mainPhoto.width ? 'news-portrait' : ''}`}
            >
              <ImageWithFallback
                src={mainPhoto.fullUrl}
                alt={news.title}
                width={mainPhoto.width}
                height={mainPhoto.height}
                unoptimized
                className="w-full h-auto"
                priority
              />
            </PhotoViewer>
          )}
        </div>

        <div className="news-body mx-auto max-w-3xl border-t border-gray-300 empty:hidden">
          <PortableTextBody
            value={news.body ?? news.text}
            blockquote={({ children, value }) => {
              const text = toPlainText(value)
              return <blockquote>{text.includes('»') && !text.includes('«') && '«'}{children}</blockquote>
            }}
          />
        </div>

        <NewsPhotoGallery photos={photos} startIndex={mainPhoto ? 1 : 0} />

        <div className="mt-10 pt-5 border-t border-gray-300">
          <Link
            href="/news"
            className="group inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-primary-text"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16l-4-4m0 0l4-4m-4 4h18"
              />
            </svg>
            <span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
              Повернутися до новин
            </span>
          </Link>
        </div>
      </article>
    </>
  )
}
