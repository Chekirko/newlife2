'use client'

import { clsx } from 'clsx'
import { MinistryCard, MinistryCardGrid } from '@/components/ui/MinistryCard'
import type { SanityMinistryCard } from '@/sanity/lib/types'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'

// =========================================
// MINISTRY GRID SECTION
// =========================================

export interface MinistryGridSectionProps {
  preTitle?: string
  title?: string
  description?: string
  items: SanityMinistryCard[]
  columns?: 2 | 3 | 4
  className?: string
}

export const MinistryGridSection = ({
  preTitle,
  title,
  description,
  items,
  columns = 3,
  className,
}: MinistryGridSectionProps) => {
  return (
    <section className={clsx(className)}>
      <div className="container-larexa">
        {(preTitle || title || description) && (
          <div className="max-w-3xl mx-auto text-center mb-10">
            {preTitle && <span className="section-label section-label-center">{preTitle}</span>}
            {title && <h2 className="section-title mb-4">{title}</h2>}
            {description && <p className="section-intro mb-0">{description}</p>}
          </div>
        )}

        <MinistryCardGrid columns={columns}>
          {items.map((item) => (
            <MinistryCard
              key={item._id}
              title={item.title}
              shortDescription={item.shortDescription}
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
