import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import TeamMemberPage from '@/app/(front)/team/[slug]/page'
import { TEAM_MEMBER_BY_SLUG_QUERY } from '@/app/(front)/team/[slug]/queries'
import { HonorarySection } from '@/app/(front)/team/components/HonorarySection'
import { TeamSection } from '@/app/(front)/team/components/TeamSection'
import { PortableTextBody } from '@/components/PortableTextBody'
import { client } from '@/sanity/lib/client'
import type { SanityTeamMember } from '@/sanity/lib/types'

// Match the standalone JSX and Next image setup in check-ministries.
Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const portrait = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const member: SanityTeamMember = {
    _id: '1', slug: 'anna', name: 'Анна', category: ['honorary'], title: 'Диякон',
    candidateTitle: null, responsibility: null, order: 1, bio: null, photo: portrait,
  }
  mock.method(client, 'fetch', async (query: string) => query === TEAM_MEMBER_BY_SLUG_QUERY ? member : null)
  for (const photo of [null, { asset: { _ref: 'broken' } }, portrait]) {
    member.photo = photo
    const html = renderToStaticMarkup(await TeamMemberPage({ params: Promise.resolve({ slug: member.slug }) }))
    assert.doesNotMatch(html, /page-hero|<h2[^>]*>Анна/)
    assert.equal(html.includes('profile-with-photo'), photo === portrait)
    assert.equal(html.match(/<h1\b/g)?.length, 1)
    assert.match(html, /<h1\b[^>]*>Анна<\/h1>/)
    const person = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? '')
    assert.equal(person['@type'], 'Person')
    assert.equal(person.name, member.name)
    assert.equal(person.jobTitle, member.title)
    assert.equal('image' in person, photo === portrait)
    assert.equal(html.includes('aria-haspopup="dialog"'), photo === portrait)
    assert.equal(html.includes('q=100'), photo === portrait)
    for (const section of [
      <HonorarySection key="honorary" members={[member]} />,
      <TeamSection key="team" members={[member]} preTitle="" title="" subtitleField="title" />,
    ]) {
      const card = renderToStaticMarkup(section)
      assert.deepEqual(card.match(/<h[1-6]\b/g), ['<h2', '<h3'])
      assert.match(card, /<h3\b[^>]*>Анна<\/h3>/)
      assert.match(card, /href="\/team\/anna"/)
      assert.doesNotMatch(card, /placeholder\.jpg/)
      // The visible name already labels the link, including when the image fails.
      assert.equal(card.includes('<img '), photo === portrait)
      if (photo === portrait) assert.match(card, /<img [^>]*alt=""/)
      assert.match(card, /До профілю/)
    }
  }
  member.category = ['ordained', 'candidate', 'responsible']
  member.candidateTitle = 'Кандидат в пресвітери'
  member.responsibility = ['Освіта', 'Хор']
  assert.equal(renderToStaticMarkup(<HonorarySection members={[]} />), '')
  for (const [count, columns] of [0, 0, 2, 3, 4, 3, 3, 4, 4, 4].entries()) {
    const members = Array.from({ length: count }, (_, i) => ({ ...member, _id: String(i), slug: `anna-${i}` }))
    const group = renderToStaticMarkup(
      <TeamSection members={members} preTitle="Напрями" title="Відповідальні" subtitleField="responsibility" />
    )
    assert.equal(group.includes('Поки що немає'), count === 0)
    assert.equal(group.includes('team-solo'), count === 1)
    assert.equal(group.includes('До профілю'), count === 1)
    if (columns) assert.ok(group.includes(`data-columns="${columns}"`))
    assert.deepEqual([...group.matchAll(/href="\/team\/([^"]+)"/g)].map(match => match[1]), members.map(m => m.slug))
    assert.equal(group.match(/>Освіта</g)?.length ?? 0, count)
    assert.doesNotMatch(group, /Хор/)
  }
  const candidate = renderToStaticMarkup(
    <TeamSection members={[member]} preTitle="На шляху служіння" title="Кандидати" subtitleField="candidateTitle" />
  )
  assert.ok(candidate.includes(member.candidateTitle))
  assert.doesNotMatch(candidate, /Диякон|Освіта/)
  console.log('Team photobook layouts and group-specific captions OK')
  const profile = renderToStaticMarkup(await TeamMemberPage({ params: Promise.resolve({ slug: member.slug }) }))
  const roles = [member.title, member.candidateTitle, ...member.responsibility]
  const person = JSON.parse(profile.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? '')
  assert.equal(person.jobTitle, roles.join(', '))
  for (const role of roles) assert.ok(profile.includes(`>${role}</span>`), `Missing role: ${role}`)
  assert.equal(profile.match(/<h1\b/g)?.length, 1)
  console.log('Team portraits, visible roles and Person JSON-LD OK')

  member.bio = [{
    _type: 'block', _key: 'verse', style: 'blockquote', markDefs: [],
    children: [
      { _type: 'span', _key: 'words', text: '«Невпинно моліться!»', marks: ['em'] },
      { _type: 'span', _key: 'source', text: ' (1 Солунян 5:17)', marks: [] },
    ],
  }]
  const bio = renderToStaticMarkup(await TeamMemberPage({ params: Promise.resolve({ slug: member.slug }) }))
  const quote = bio.match(/<blockquote\b.*?<\/blockquote>/s)?.[0] ?? ''
  assert.match(quote, /<svg aria-hidden="true"/)
  assert.match(quote, /<em[^>]*>Невпинно моліться!<\/em> \(1 Солунян 5:17\)/)
  assert.doesNotMatch(quote, /border-l-|bg-gray-50/)

  const standard = renderToStaticMarkup(<PortableTextBody value={member.bio} />)
  assert.match(standard, /border-l-4/)
  assert.match(standard, /«Невпинно моліться!»/)
  console.log('Profile and default quotes OK')
}

void check()
