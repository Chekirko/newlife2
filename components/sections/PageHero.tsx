import Link from 'next/link'
import { ImageWithFallback } from '../ui/ImageWithFallback'

export interface Breadcrumb {
  label: string
  href?: string
}

export interface PageHeroProps {
  title: string
  backgroundImage?: string
  breadcrumbs?: Breadcrumb[]
  className?: string
}

function PagePath({ items }: { items: Breadcrumb[] }) {
  return (
    <nav aria-label="Хлібні крихти">
      <ol className="page-path">
        {items.map(({ label, href }, index) => (
          <li key={index} className={href ? 'flex items-center gap-2.5' : 'sr-only'}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {href ? (
              <Link href={href}>
                {items.length === 2 && <span aria-hidden="true" className="mr-2 inline-block">←</span>}
                {label}
              </Link>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PageHero({
  title,
  backgroundImage = '/images/ministries-hero.jpg',
  breadcrumbs = [],
  className,
}: PageHeroProps) {
  return (
    <section className={`page-hero relative isolate flex min-h-[350px] items-center overflow-hidden py-10 lg:min-h-[450px] ${className || ''}`}>
      <ImageWithFallback
        src={backgroundImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover -z-10"
      />
      <div className="absolute inset-0 bg-black/[0.56]" />
      <div className="container-larexa relative w-full text-center">
        <h1 className="page-title mx-auto mb-0 max-w-[1000px] text-white">{title}</h1>
        {breadcrumbs.length > 0 && <PagePath items={breadcrumbs} />}
      </div>
    </section>
  )
}

export function PageIntro({ title, parent }: { title: string; parent?: Required<Breadcrumb> }) {
  const home = { label: 'Головна', href: '/' }
  return (
    <>
      <PagePath items={parent ? [home, parent, { label: title }] : [home, { label: title }]} />
      <h1 className="page-title">{title}</h1>
    </>
  )
}

export default PageHero
