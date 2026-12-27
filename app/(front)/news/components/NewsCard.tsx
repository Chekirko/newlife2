import Link from 'next/link'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { formatDate } from '@/lib/utils'

interface NewsCardProps {
  title: string
  slug: string
  publishedAt: string
  mainCategory?: string | null
  text?: string | null
  imageUrl: string | null
  lead: boolean
  withSidebar: boolean
}

export function NewsCard({ title, slug, publishedAt, mainCategory, text, imageUrl, lead, withSidebar }: NewsCardProps) {
  const sizes = lead && withSidebar
    ? '(max-width: 699px) 100vw, (max-width: 959px) 48vw, (max-width: 1279px) 62vw, 780px'
    : `(max-width: 699px) 100vw, ${lead ? '48vw' : '30vw'}`

  return (
    <article>
      <Link href={`/news/${slug}`} className="news-story">
        <div className="news-photo">
          <ImageWithFallback src={imageUrl} alt="" fill sizes={sizes} className="object-cover" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm mb-2.5">
            {mainCategory && <span className="news-label">{mainCategory}</span>}
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
          </div>
          <h2 className={lead ? 'feature-title' : 'subheading'}>{title}</h2>
          {text && <p className="mt-3.5 text-gray-700">{text}</p>}
          <span className="news-action">Читати далі <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    </article>
  )
}
