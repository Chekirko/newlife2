import Link from 'next/link'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import type { SanityTeamMemberCard } from '@/sanity/lib/types'

interface TeamMemberCardProps {
  member: SanityTeamMemberCard
  subtitle?: string | null
  solo: boolean
  honorary: boolean
}

export function TeamMemberCard({ member, subtitle, solo, honorary }: TeamMemberCardProps) {
  const { slug, photo, name } = member
  const src = hasImageAsset(photo)
    ? urlFor(photo).width(600).height(honorary ? 600 : 800).url()
    : null

  return (
    <Link href={`/team/${slug}`} className="team-person">
      <div className={`team-face relative overflow-hidden rounded-xl bg-gray-200 ${solo || honorary ? 'aspect-square' : 'aspect-4/5'}`}>
        <ImageWithFallback
          src={src}
          alt=""
          fill
          sizes={solo ? '(min-width: 700px) 342px, 248px' : '(min-width: 700px) 328px, 46vw'}
          className="object-cover object-[center_25%]"
        />
      </div>
      <div className="team-caption">
        <h3 className={solo ? 'subheading' : 'card-title'}>{name}</h3>
        {subtitle && <span className="team-role">{subtitle}</span>}
        {solo && <span className="updates-link"><span>До профілю</span></span>}
      </div>
    </Link>
  )
}
