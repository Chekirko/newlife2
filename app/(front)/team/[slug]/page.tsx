import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { toPlainText } from '@portabletext/react'
import { PageIntro, PhotoViewer, PortableTextBody } from '@/components'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import { TEAM_MEMBER_BY_SLUG_QUERY, TEAM_MEMBER_SLUGS_QUERY } from './queries'
import type { SanityTeamMember } from '@/sanity/lib/types'
import { jsonLdHtml } from '@/lib/utils'
import { ProfileQuote, formatProfileQuote } from './ProfileQuote'

export const revalidate = 60 // Revalidate page every 60 seconds

// SSG (senior-frontend skill: generateStaticParams pattern)
export async function generateStaticParams() {
  const slugs = await client.fetch<{ slug: string }[]>(TEAM_MEMBER_SLUGS_QUERY)
  return slugs.map((s) => ({ slug: s.slug }))
}

// Dynamic metadata
export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const member = await client.fetch<SanityTeamMember | null>(
    TEAM_MEMBER_BY_SLUG_QUERY, { slug }
  )
  if (!member) return { title: 'Служитель не знайдений' }
  const plainBio = member.bio ? toPlainText(member.bio) : ''
  return {
    title: `${member.name} | Церква «Нове Життя»`,
    description: plainBio.slice(0, 160) || `${member.name} — служитель церкви «Нове Життя»`,
    ...pageUrls(`/team/${slug}`),
  }
}

export default async function TeamMemberPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const member = await client.fetch<SanityTeamMember | null>(TEAM_MEMBER_BY_SLUG_QUERY, { slug })
  if (!member) notFound()

  const photo = hasImageAsset(member.photo) ? member.photo : null
  const fullUrl = photo ? originalImageUrl(photo) : null
  const roles: string[] = []
  if (member.title) roles.push(member.title)
  if (member.candidateTitle) roles.push(member.candidateTitle)
  if (member.responsibility?.length) roles.push(...member.responsibility)

  return (
    <>
      {/* Person JSON-LD (schema-markup skill) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: member.name,
            jobTitle: roles.join(', ') || undefined,
            image: photo ? urlFor(photo).width(800).height(1000).url() : undefined,
            worksFor: {
              '@type': 'Organization',
              name: 'Церква «Нове Життя»',
              address: { '@type': 'PostalAddress', addressLocality: 'Борислав' },
            },
          }),
        }}
      />

      <section className="detail-page pb-12 lg:pb-20">
        <div className="container-larexa">
          <div className={fullUrl ? 'profile-with-photo' : 'max-w-3xl'}>
            <PageIntro title={member.name} parent={{ label: 'Команда', href: '/team' }} />
            {fullUrl && (
              <div className="portrait relative mx-auto mb-8 aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-xl bg-gray-100 md:mb-0">
                <PhotoViewer photos={[{
                  id: member._id,
                  thumbUrl: fullUrl,
                  fullUrl,
                  alt: member.name,
                  width: member.photoDimensions?.width ?? 800,
                  height: member.photoDimensions?.height ?? 1000,
                }]} className="absolute inset-0 h-full">
                  <ImageWithFallback
                    src={fullUrl}
                    unoptimized
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                    priority
                  />
                </PhotoViewer>
              </div>
            )}

            <div>
              {/* Roles */}
              <div className="flex flex-wrap gap-2 mb-6">
                {member.title && (
                  <span className="bg-grad-readable text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                    {member.title}
                  </span>
                )}
                {member.candidateTitle && (
                  <span className="bg-amber-100 text-amber-800 text-sm font-semibold px-4 py-1.5 rounded-full">
                    {member.candidateTitle}
                  </span>
                )}
                {member.responsibility?.map((r) => (
                  <span key={r} className="border border-primary text-primary-text text-sm font-semibold px-4 py-1.5 rounded-full">
                    {r}
                  </span>
                ))}
              </div>

              {/* Bio */}
              {member.bio && (
                <div className="max-w-none">
                  <PortableTextBody
                    value={Array.isArray(member.bio) ? member.bio.map(formatProfileQuote) : member.bio}
                    blockquote={ProfileQuote}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
