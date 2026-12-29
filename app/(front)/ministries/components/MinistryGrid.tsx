import { MinistryCard, MinistryCardGrid } from '@/components/ui/MinistryCard'
import type { SanityMinistryCard } from '@/sanity/lib/types'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'

// =========================================
// MINISTRY GRID SECTION
// =========================================

export interface MinistryGridSectionProps {
  description: string
  items: SanityMinistryCard[]
}

export const MinistryGridSection = ({ description, items }: MinistryGridSectionProps) => {
  return (
    <section aria-label="Каталог служінь" className="pt-[clamp(36px,4vw,60px)] pb-[clamp(48px,5.8vw,92px)]">
      <div className="container-larexa">
        <p className="section-intro mx-auto mb-[clamp(30px,3.3vw,48px)] max-w-3xl text-center text-balance">
          {description}
        </p>
        <MinistryCardGrid className="ministry-album">
          {items.map((item) => (
            <MinistryCard
              key={item._id}
              title={item.title}
              image={hasImageAsset(item.image) ? urlFor(item.image).width(600).height(450).url() : null}
              href={`/ministries/${item.slug}`}
            />
          ))}
        </MinistryCardGrid>
      </div>
    </section>
  )
}

export default MinistryGridSection
