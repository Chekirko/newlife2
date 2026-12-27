import Link from 'next/link'
import { getImageProps } from 'next/image'
import { inline, paragraphs } from '../../../lib/accent-text'
import { visionPath, type Vision } from '../../../lib/our-vision'
import { hasImageAsset, urlFor } from '../../../sanity/lib/image'

type Photo = NonNullable<Vision['mainPhoto']>

function VisionPhoto({ photo, detail, previewWidth }: {
  photo: Photo
  detail: boolean
  previewWidth?: number
}) {
  const alt = photo.alt?.trim() || ''
  function variant(mobile: boolean) {
    // The two frames have nearly the same aspect ratio, wider on phones.
    const aspect = mobile ? 1.48 : 1.14
    return getImageProps({
      src: urlFor(photo).url(), alt, fill: true,
      sizes: detail ? '(max-width: 699px) 49vw, (min-width: 1200px) 280px, 23vw'
        : '(max-width: 699px) 95vw, (min-width: 1200px) 570px, 46vw',
      loader: ({ width }) => urlFor(photo).width(width).height(Math.round(width / aspect))
        .fit('max').auto('format').url(),
    }).props
  }
  const small = variant(true)
  const large = variant(false)
  return (
    <picture>
      {!previewWidth && <source media="(max-width: 699px)" sizes={small.sizes} srcSet={small.srcSet} />}
      <img {...(previewWidth && previewWidth < 700 ? small : large)} alt={alt} />
    </picture>
  )
}

export function OurVision({ vision, previewWidth }: { vision: Vision; previewWidth?: number }) {
  const heading = paragraphs(vision.heading)[0]
  const intro = paragraphs(vision.intro)
  const mission = paragraphs(vision.mission)
  if (vision.visible === false || (!heading && !intro.length && !mission.length)) return null

  const photos = [vision.mainPhoto, vision.detailPhoto].filter(hasImageAsset)
  const href = visionPath(vision.linkPath)
  const label = vision.preTitle?.trim()
  return (
    <section
      id={previewWidth ? undefined : 'who-we-are'}
      className="our-vision scroll-mt-[140px] lg:scroll-mt-[180px]"
      aria-label={label || 'Хто ми'}
    >
      <div className={photos.length ? 'vision-layout' : 'vision-layout no-photos'}>
        <div className="vision-lead">
          {label && <span className="section-label">{label}</span>}
          {heading && <h2 className="section-title mb-0">{inline(heading)}</h2>}
          {intro.map(block => <p className="section-intro" key={block._key}>{inline(block)}</p>)}
        </div>
        {photos.length > 0 && (
          <div className="vision-photos">
            {photos.map((photo, index) => (
              <VisionPhoto key={index} photo={photo} detail={index === 1} previewWidth={previewWidth} />
            ))}
          </div>
        )}
        <div className="vision-end">
          {mission.length > 0 && (
            <div className="vision-mission">
              {vision.missionLabel?.trim() && <span>{vision.missionLabel.trim()}</span>}
              {mission.map(block => <p key={block._key}>{inline(block)}</p>)}
            </div>
          )}
          {href && vision.linkText?.trim() && (
            <Link href={href} target={previewWidth ? '_blank' : undefined} prefetch={false}>
              <span>{vision.linkText.trim()}</span>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
