import type { SanityTeamMemberCard } from '@/sanity/lib/types'
import { TeamSection } from './TeamSection'

interface HonorarySectionProps {
  members: SanityTeamMemberCard[]
  bgClass?: string
}

export function HonorarySection({ members, bgClass = 'bg-gray-50' }: HonorarySectionProps) {
  if (!members.length) return null

  return (
    <TeamSection
      honorary
      preTitle="Шана та повага"
      title="Почесні служителі церкви"
      subtitleField="title"
      members={members}
      bgClass={bgClass}
    />
  )
}
