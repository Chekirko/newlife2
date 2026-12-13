import { getImageProps } from 'next/image'
import type { HomeHeroData } from '@/lib/homepage'
import { urlFor } from '@/sanity/lib/image'

function HeroPhoto({ image }: { image: NonNullable<HomeHeroData['image']> }) {
  // Crop around the Studio hotspot before resizing. Allow for object-cover on tall screens.
  function variant(aspect: number, sizes: string) {
    return getImageProps({
      src: urlFor(image).url(),
      alt: '',
      fill: true,
      sizes,
      loading: 'eager',
      fetchPriority: 'high',
      className: 'object-cover',
      loader: ({ width }) => urlFor(image)
        .width(width).height(Math.round(width / aspect))
        .fit('max').quality(90).auto('format').url(),
    }).props
  }

  const mobile = variant(4 / 5, '(max-width: 400px) 400px, 100vw')
  const desktop = variant(16 / 9, '(min-width: 1334px) 100vw, (min-width: 1024px) 1334px, 1024px')
  return (
    <picture>
      <source media="(max-width: 767px)" sizes={mobile.sizes} srcSet={mobile.srcSet} />
      <img {...desktop} alt="" />
    </picture>
  )
}

export function HomeHero({ hero }: { hero: HomeHeroData }) {
  return (
    <section className="relative flex min-h-[500px] items-center overflow-hidden bg-gray-800 py-12 lg:min-h-[750px]">
      {hero.image && <HeroPhoto image={hero.image} />}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/60 to-black/40" />
      <div className="container-larexa relative text-center">
        <div className="mx-auto max-w-3xl [overflow-wrap:anywhere]">
          {hero.preTitle && (
            <p className="mb-2 text-balance font-alt text-xl italic text-white lg:text-2xl">{hero.preTitle}</p>
          )}
          <h1 className="mb-4 text-balance text-3xl font-bold text-white lg:text-5xl xl:text-6xl">
            {hero.title}
          </h1>
          {hero.subtitle && (
            <p className="mx-auto mb-6 max-w-xl text-pretty text-lg text-white lg:text-xl">{hero.subtitle}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="/contact#map" className="btn btn-grad max-w-full whitespace-normal">{hero.buttonText}</a>
            <a href="/about" className="btn btn-outline-white max-w-full whitespace-normal">{hero.secondaryButtonText}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
