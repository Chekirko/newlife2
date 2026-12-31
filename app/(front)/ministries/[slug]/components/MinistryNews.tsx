import Link from 'next/link'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { formatDate } from '@/lib/utils'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import type { SanityNews } from '@/sanity/lib/types'

export function MinistryNews({ news, slug }: { news: SanityNews[]; slug: string }) {
  if (!news.length) return null

  return (
    <section className="ministry-news">
      <div className="container-larexa">
        <div className="magazine-heading">
          <h2 className="section-title mb-0">Новини служіння</h2>
          <Link className="updates-link" href={`/news?ministry=${encodeURIComponent(slug)}`}>
            <span>Усі новини служіння</span>
          </Link>
        </div>
        <div className="ministry-stories">
          {news.map(({ _id, title, slug, publishedAt, mainCategory, image, text }, index) => {
            const lead = index === 0
            const src = hasImageAsset(image)
              ? urlFor(image).width(lead ? 1200 : 450).height(lead ? 800 : 300).url()
              : null
            return (
              <article key={_id}>
                <Link href={`/news/${slug}`}>
                  <div className="magazine-photo">
                    <ImageWithFallback src={src} alt="" fill className="object-cover"
                      sizes={lead ? '(max-width: 699px) 100vw, (max-width: 1199px) 48vw, 530px' : '(max-width: 699px) 28vw, 160px'} />
                  </div>
                  <div>
                    <div className="magazine-byline">
                      {publishedAt && <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>}
                      {mainCategory && <span>{mainCategory}</span>}
                    </div>
                    <h3 className={lead ? 'feature-title' : 'card-title'}>{title}</h3>
                    {lead && text && <p className="section-intro">{text}</p>}
                    {lead && <span className="updates-link"><span>Читати новину</span></span>}
                  </div>
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
