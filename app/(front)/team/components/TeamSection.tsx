import type { SanityTeamMemberCard } from '@/sanity/lib/types'
import { TeamMemberCard } from './TeamMemberCard'

interface TeamSectionProps {
  preTitle: string
  title: string
  members: SanityTeamMemberCard[]
  subtitleField: 'title' | 'responsibility' | 'candidateTitle'
  honorary?: boolean
  bgClass?: string
}

export function TeamSection({
  preTitle, title, members, subtitleField, honorary = false, bgClass = '',
}: TeamSectionProps) {
  const count = members.length
  const solo = count === 1
  const columns = count === 2 ? 2 : (count === 4 || count >= 7 ? 4 : 3)
  const centered = honorary || subtitleField === 'candidateTitle'
  const cards = members.map(member => {
    const value = member[subtitleField]
    return (
      <TeamMemberCard
        key={member._id}
        member={member}
        subtitle={Array.isArray(value) ? value[0] : value}
        solo={solo}
        honorary={honorary}
      />
    )
  })

  return (
    <section className={`team-book ${bgClass}`}>
      <div className="container-larexa">
        <div className={solo ? 'team-solo' : undefined}>
          <div className="team-heading">
            <span className={solo ? 'section-label' : 'section-label section-label-center'}>{preTitle}</span>
            <h2 className="section-title mb-0">{title}</h2>
          </div>
          {count === 0 ? (
            <p className="text-center text-gray-700 italic">Поки що немає доданих служителів у цій категорії.</p>
          ) : solo ? (
            cards
          ) : (
            <div className={`team-portraits ${centered ? 'text-center' : 'text-left'}`} data-columns={columns}>
              {cards}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
