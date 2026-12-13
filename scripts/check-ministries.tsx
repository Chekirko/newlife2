import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import MinistryDetailPage from '@/app/(front)/ministries/[slug]/page'
import { MINISTRY_BY_SLUG_QUERY } from '@/app/(front)/ministries/[slug]/queries'
import { client } from '@/sanity/lib/client'

// The standalone tsx runner uses the classic JSX runtime for page components.
Object.assign(globalThis, { React })
// Standalone SSR runs outside Next's configured image loader.
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const first = { _id: '1', name: 'Анна', slug: 'anna', photo }
  const second = { _id: '2', name: 'Іван', slug: 'ivan', photo }
  const ministry = { title: 'Хор', slug: 'choir', leaders: [] as unknown }
  mock.method(client, 'fetch', async (query: string) => query === MINISTRY_BY_SLUG_QUERY ? ministry : [])
  async function render() {
    return renderToStaticMarkup(await MinistryDetailPage({ params: Promise.resolve({ slug: ministry.slug }) }))
  }

  for (const leaders of [undefined, null, [], [null], [{ ...first, slug: ' ' }, { ...second, name: null }]]) {
    ministry.leaders = leaders
    const html = await render()
    assert.ok(html.includes('Хор'))
    assert.doesNotMatch(html, /Відповідальн|href="\/team\//)
  }
  ministry.leaders = [null, first, null]
  const single = await render()
  assert.match(single, /Відповідальний за служіння/)
  assert.equal(single.match(/href="\/team\/[^"]+"/g)?.join(), 'href="/team/anna"')

  ministry.leaders = [second, null, first]
  const multiple = await render()
  assert.match(multiple, /Відповідальні за служіння/)
  assert.deepEqual(multiple.match(/href="\/team\/[^"]+"/g), ['href="/team/ivan"', 'href="/team/anna"'])
  console.log('Ministry leader references OK')
}

void check()
