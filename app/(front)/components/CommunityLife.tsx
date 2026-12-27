import { getImageProps } from 'next/image'
import { hasImageAsset, urlFor } from '../../../sanity/lib/image'
import type { HOMEPAGE_QUERYResult } from '../../../sanity/lib/sanity.types'

type PublishedBlock = NonNullable<NonNullable<HOMEPAGE_QUERYResult>['communityLife']>[number]
// Studio also renders drafts while individual fields are still unset.
type Block = Partial<PublishedBlock> & { _key: string }

function Photo({ image, previewWidth }: { image: Block['image']; previewWidth?: number }) {
  if (!hasImageAsset(image)) return null
  const source = image
  function variant(square: boolean) {
    return getImageProps({
      src: urlFor(source).url(), alt: '', fill: true,
      sizes: square ? '(max-width: 699px) 29vw, 45vw' : '(min-width: 1200px) 562px, 48vw',
      loader: ({ width }) => urlFor(source).width(width)
        .height(square ? width : Math.round(width / 1.44)).fit('max').auto('format').url(),
    }).props
  }
  const small = variant(true)
  const large = variant(false)
  return (
    <picture>
      {previewWidth ? null : <source media="(max-width: 1099px)" sizes={small.sizes} srcSet={small.srcSet} />}
      <img {...(previewWidth && previewWidth < 1100 ? small : large)} alt="" />
    </picture>
  )
}

export function CommunityLife({ blocks, previewWidth }: {
  blocks: ReadonlyArray<Block | null>
  previewWidth?: number
}) {
  const rows = blocks.flatMap(block => {
    if (!block) return []
    const topics = [
      { title: block.title, description: block.description },
      { title: block.secondTitle, description: block.secondDescription },
    ].filter(item => item.title?.trim() && item.description?.trim())
    return topics.length ? [{ ...block, topics }] : []
  })
  if (!rows.length) return null

  return (
    <section className="community-life">
      <div className="community-body">
        <div className="community-heading">
          <span className="section-label section-label-center">Що ви знайдете</span>
          <h2 className="section-title mb-4">Більше, ніж просто церква</h2>
          <p className="section-intro">Церква — це місце, де кожен може знайти спільноту, підтримку та духовне зростання.</p>
        </div>
        <div>
          {rows.map(row => (
            <div className="community-row" key={row._key}>
              <Photo image={row.image} previewWidth={previewWidth} />
              <div>
                {row.topics.map((topic, index) => (
                  <div className="community-topic" key={index}>
                    <h3 className="subheading">{topic.title}</h3>
                    <p>{topic.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
