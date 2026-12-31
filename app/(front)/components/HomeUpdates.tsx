import Link from 'next/link'
import { ImageWithFallback } from '../../../components/ui/ImageWithFallback'
import { magazineDefaults, posterDefaults } from '../../../lib/home-updates'
import type { SiteSettings } from '../../../lib/site-settings'
import { formatDate } from '../../../lib/utils'
import { hasImageAsset, urlFor } from '../../../sanity/lib/image'
import type { HOMEPAGE_QUERYResult, NEWS_QUERYResult } from '../../../sanity/lib/sanity.types'

type Homepage = NonNullable<HOMEPAGE_QUERYResult>

export function ServicePoster({ services, address, copy }: {
  services: SiteSettings['services']
  address: Pick<SiteSettings['address'], 'city' | 'street'>
  copy?: Partial<Homepage['servicePoster']>
}) {
  const visit = services.length
    ? copy?.visitLabel?.trim() || posterDefaults.visitLabel
    : copy?.contactLabel?.trim() || posterDefaults.contactLabel

  return (
    <section className="service-poster">
      <div className="updates-body">
        <span className="section-label section-label-center text-white">{copy?.preTitle?.trim() || posterDefaults.preTitle}</span>
        <h2 className="section-title mb-0 text-white">{copy?.title?.trim() || posterDefaults.title}</h2>
        {services.length ? (
          <ul>
            {services.map(({ day, time, endTime, endsNextDay, label }, i) => (
              <li key={`${day}-${time}-${i}`}>
                <strong>{day}</strong>
                <div className="poster-hour">
                  <time dateTime={time}>{time}</time>
                  {endTime && <span> до <time dateTime={endTime}>{endTime}</time>{endsNextDay && ' наступного дня'}</span>}
                </div>
                {label && <span>{label}</span>}
              </li>
            ))}
          </ul>
        ) : <p className="poster-empty">{copy?.emptyMessage?.trim() || posterDefaults.emptyMessage}</p>}
        <div className="poster-location">
          <p>{address.city}, {address.street}</p>
          <div>
            <Link href="/contact" className="btn btn-white">{visit}</Link>
            <Link href="/contact#map" className="updates-link"><span>{copy?.mapLabel?.trim() || posterDefaults.mapLabel}</span></Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function NewsMagazine({ news, copy }: {
  news: NEWS_QUERYResult
  copy?: Partial<Homepage['newsMagazine']>
}) {
  if (!news.length) return null
  return (
    <section className="news-magazine">
      <div className="updates-body">
        <div className="magazine-heading">
          <div>
            <span className="section-label">{copy?.preTitle?.trim() || magazineDefaults.preTitle}</span>
            <h2 className="section-title mb-0">{copy?.title?.trim() || magazineDefaults.title}</h2>
          </div>
          <Link className="updates-link" href="/news"><span>{copy?.archiveLabel?.trim() || magazineDefaults.archiveLabel}</span></Link>
        </div>
        <div className="magazine-stories">
          {news.map(({ _id, title, image, slug, mainCategory, ministry, publishedAt, text }, index) => {
            const lead = index === 0
            const src = hasImageAsset(image)
              ? urlFor(image).width(lead ? 1200 : 450).height(lead ? 800 : 300).url()
              : null
            return (
              <article key={_id}>
                <Link href={`/news/${slug}`}>
                  <div className="magazine-photo">
                    <ImageWithFallback src={src} alt="" fill className="object-cover"
                      sizes={lead ? '(max-width: 699px) 100vw, (max-width: 1199px) 48vw, 595px' : '(max-width: 699px) 28vw, 165px'} />
                  </div>
                  <div className="magazine-byline">
                    {publishedAt && <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>}
                    {mainCategory && <span>{mainCategory}</span>}
                    {ministry && <span>{ministry}</span>}
                  </div>
                  <h3 className={lead ? 'feature-title' : 'card-title'}>{title}</h3>
                  {lead && text && <p>{text}</p>}
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
