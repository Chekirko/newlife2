import { clsx } from 'clsx'
import { ImageWithFallback } from './ImageWithFallback'
import Link from 'next/link'

// =====================
// Ministry Card Component
// =====================

export interface MinistryCardProps {
  title: string
  /** Image URL (Sanity CDN from urlFor() or static path); null → branded placeholder */
  image?: string | null
  href?: string
  className?: string
}

export const MinistryCard = ({
  title,
  image,
  href = '#',
  className,
}: MinistryCardProps) => {
  return (
    <Link href={href} className={clsx('ministry-print relative block bg-white text-center', className)}>
      <div className="relative aspect-4/3">
        <ImageWithFallback
          src={image ?? null}
          alt=""
          fill
          sizes="(min-width: 1200px) 348px, (min-width: 992px) 30vw, (min-width: 576px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
      <h2 className="card-title relative z-10 mx-1.5 mt-4 mb-0">{title}</h2>
    </Link>
  )
}

// =====================
// Ministry Card Grid Container
// =====================

export type MinistryGridColumns = 2 | 3 | 4

export interface MinistryCardGridProps {
  children: React.ReactNode
  columns?: MinistryGridColumns
  className?: string
}

const gridClasses: Record<MinistryGridColumns, string> = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export const MinistryCardGrid = ({
  children,
  columns = 3,
  className,
}: MinistryCardGridProps) => {
  return (
    <div className={clsx(
      'grid items-start gap-[clamp(22px,2.4vw,36px)]',
      gridClasses[columns],
      className
    )}>
      {children}
    </div>
  )
}

export default MinistryCard
