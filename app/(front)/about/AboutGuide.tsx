import Link from 'next/link'
import { PhotoViewer } from '@/components/ui/PhotoViewer'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import type { AboutContent, GuidePhoto } from '@/lib/about-data'
import type { SiteSettings } from '@/lib/site-settings'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import { AboutWithStats } from '../components/AboutWithStats'
import { GuideSymbol } from './GuideSymbol'

function GuideImage({ photo, team = false }: { photo?: GuidePhoto; team?: boolean }) {
  if (!hasImageAsset(photo)) return null
  const alt = photo.alt?.trim() || (team ? 'Спільне фото служителів' : '')
  const height = team ? 504 : 800
  const src = urlFor(photo).width(1200).height(height).fit('max').quality(90).url()
  const image = (
    <ImageWithFallback src={src} width={1200} height={height} alt={alt}
      sizes="(max-width: 699px) 96vw, (min-width: 1200px) 620px, 48vw"
      className="w-full rounded-lg object-cover" />
  )
  const size = photo.dimensions
  if (!team || !size?.width || !size.height) return image
  return (
    <PhotoViewer className="guide-team-photo relative" photos={[{
      id: photo.asset._ref, thumbUrl: src, fullUrl: originalImageUrl(photo),
      width: size.width, height: size.height, alt,
    }]}>
      {image}
      <span className="fas fa-expand" aria-hidden="true" />
    </PhotoViewer>
  )
}

export function AboutGuide({ about, settings }: {
  about: AboutContent
  settings: Pick<SiteSettings, 'services' | 'address'>
}) {
  const { whatToExpect: visit, leadership, stats, finalCta: invitation } = about
  const meeting = settings.services.find(service => service.day === invitation.day)
  return (
    <>
      <section className="about-guide" aria-labelledby="guide-title">
        <div className="container-larexa guide-visit">
          <div>
            <span className="section-label">{visit.preTitle}</span>
            <h2 id="guide-title" className="section-title mb-4">{visit.title}</h2>
            <p className="section-intro m-0">{visit.description}</p>
            <GuideImage photo={visit.photo} />
          </div>
          <div className="guide-answers">
            <ul role="list">
              {visit.items.map((item, index) => (
                <li key={index}>
                  <GuideSymbol icon={item.icon} />
                  <div className="min-w-0">
                    <h3 className="card-title m-0">{item.title}</h3>
                    <p className="mt-[5px] mb-0 text-[16px] leading-[1.55] text-pretty text-gray-700">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link className="btn btn-grad" href={visit.ctaPath}>{visit.ctaText}</Link>
          </div>
        </div>
      </section>

      <section className="about-guide bg-gray-100" aria-labelledby="leadership-title">
        <div className="container-larexa guide-team">
          <div>
            <span className="section-label">{leadership.preTitle}</span>
            <h2 id="leadership-title" className="section-title mb-4">{leadership.title}</h2>
            <p className="section-intro m-0">{leadership.intro}</p>
          </div>
          <GuideImage photo={leadership.photo} team />
          <Link className="updates-link" href={leadership.ctaPath}><span>{leadership.ctaText}</span></Link>
        </div>
      </section>

      <AboutWithStats stats={stats} />

      <section className="about-guide bg-gray-100" aria-labelledby="invitation-title">
        <div className="container-larexa guide-invitation">
          <div>
            <h2 id="invitation-title" className="section-title mb-4">{invitation.title}</h2>
            <p className="section-intro m-0">{invitation.text}</p>
            <p className="my-[22px] flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[16px] text-gray-700">
              {meeting && (
                <strong className="font-semibold text-primary-text">
                  {meeting.day} {meeting.time.startsWith('11:') ? 'об' : 'о'} <time dateTime={meeting.time}>{meeting.time}</time>
                </strong>
              )}
              <span>{settings.address.city}, {settings.address.street}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-grad" href={invitation.primaryPath}>{invitation.primaryText}</Link>
              <Link className="btn btn-outline-grad" href={invitation.secondaryPath}>{invitation.secondaryText}</Link>
            </div>
          </div>
          <GuideImage photo={invitation.photo} />
        </div>
      </section>
    </>
  )
}
