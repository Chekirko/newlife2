import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { PastorGreeting } from '@/app/(front)/components/PastorGreeting'
import { initialLetter, type LetterProfile, type PastorLetter } from '@/lib/pastor-letter'
import { getHomepage } from '@/lib/homepage'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

const profile = {
  name: 'Михайло Дрен', title: 'Старший пастор', slug: 'mikhailo-dren',
  photo: { _type: 'image', asset: { _type: 'reference', _ref: 'image-abcdef-3024x4032-jpg' } },
} satisfies LetterProfile

function render(letter: PastorLetter, member: LetterProfile = profile) {
  return renderToStaticMarkup(<PastorGreeting letter={letter} profile={member} />)
}

async function check() {
  let data: unknown = { greetingProfile: profile }
  mock.method(client, 'fetch', async () => data)
  const home = await getHomepage()
  const html = render(home.pastorGreeting, home.greetingProfile)
  assert.match(html, /<h2 class="section-title\b[^"]*">Ласкаво просимо до нашої <em>церковної родини<\/em><\/h2>/)
  assert.match(html, /<em>Дорогі друзі!<\/em> Я вірю/)
  assert.match(html, /href="\/team\/mikhailo-dren"/)
  assert.match(html, /Михайло Дрен<\/strong><small>Старший пастор/)
  assert.match(html, /abcdef-3024x4032/)
  assert.doesNotMatch(html, /rect=|rect%3D|imageClip/)

  data = { pastorGreeting: { visible: false }, greetingProfile: profile }
  assert.equal(render((await getHomepage()).pastorGreeting), '')
  assert.equal(render({}), '')
  assert.equal(render({ body: [{ _type: 'block', _key: 'empty', children: [] }] }), '')

  const body = [{
    _type: 'block', _key: 'line',
    children: [
      { _type: 'span', _key: 'a', text: 'Мир ' },
      { _type: 'span', _key: 'b', text: 'вам', marks: ['accent'] },
      { _type: 'span', _key: 'c', text: ' <script>' },
    ],
  }] satisfies PastorLetter['body']
  data = { pastorGreeting: { body, authorMode: 'member' }, greetingProfile: null }
  const edited = await getHomepage()
  const missing = render(edited.pastorGreeting, edited.greetingProfile)
  assert.match(missing, /Мир <em>вам<\/em> &lt;script&gt;/)
  assert.doesNotMatch(missing, /<img|<a |<h2|Михайло|Дорогі друзі|Вітання пастора<|<script>/)

  const plain = render({ ...initialLetter, linkProfile: false, showPhoto: false })
  assert.match(plain, /Михайло Дрен/)
  assert.doesNotMatch(plain, /<a |<img/)
  assert.doesNotMatch(render(initialLetter, { ...profile, slug: null }), /<a /)
  assert.doesNotMatch(render(initialLetter, { ...profile, slug: '../other' }), /<a /)
  assert.doesNotMatch(render({ ...initialLetter, authorMode: 'none' }), /<img|<a |Михайло/)
  assert.doesNotMatch(render(initialLetter, { ...profile, photo: null }), /<img/)

  const custom = { body, authorMode: 'custom', author: 'Іван', role: 'Пастор' } satisfies PastorLetter
  assert.doesNotMatch(render(custom, null), /<a |<img/)
  assert.match(render(custom), /href="\/team\/mikhailo-dren"[^>]*><strong>Іван/)
  const extra = render({
    ...custom, photo: { _type: 'image', asset: { _type: 'reference', _ref: 'image-edcba-600x800-jpg' } },
  })
  assert.match(extra, /edcba-600x800/)
  assert.doesNotMatch(extra, /abcdef-3024x4032/)
  console.log('Pastor letter OK')
}

void check()
