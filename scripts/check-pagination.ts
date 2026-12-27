import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import NewsPage, { generateMetadata as newsMetadata } from '@/app/(front)/news/page'
import EventsPage, { generateMetadata as eventsMetadata } from '@/app/(front)/events/page'
import { NEWS_CATEGORIES_QUERY, NEWS_COUNT_QUERY, NEWS_PAGINATED_QUERY } from '@/app/(front)/news/queries'
import { EVENTS_COUNT_QUERY, EVENTS_PAGINATED_QUERY } from '@/app/(front)/events/queries'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  let total = 0
  let reads = 0
  const category = 'Свята & зустрічі'
  mock.method(client, 'fetch', async (query: string, params: Record<string, unknown>) => {
    if (query === NEWS_CATEGORIES_QUERY) return { categories: total ? [category] : [] }
    if (query === NEWS_COUNT_QUERY || query === NEWS_PAGINATED_QUERY) assert.equal(params.category, category)
    if (query === NEWS_COUNT_QUERY || query === EVENTS_COUNT_QUERY) return total
    if (query !== NEWS_PAGINATED_QUERY && query !== EVENTS_PAGINATED_QUERY) return []
    reads++
    if (!total) return []
    assert.equal(params.start, 6)
    assert.equal(params.end, 12)
    return [{
      _id: '7', title: 'Сьомий запис', slug: 'seven', text: 'Опис',
      publishedAt: '2026-12-01', startDate: '2026-12-01T10:00:00Z',
    }]
  })
  for (const [path, page, metadata] of [
    ['/news', NewsPage, newsMetadata],
    ['/events', EventsPage, eventsMetadata],
  ] as const) {
    const props = (number?: string | string[]) => ({
      searchParams: Promise.resolve({ page: number, category }),
    })
    const first = path === '/news' ? `/news?category=${encodeURIComponent(category)}` : '/events'
    const expectFirst = (number: string | string[]) => assert.rejects(page(props(number)), {
      digest: `NEXT_REDIRECT;replace;${first};307;`,
    })
    total = 0
    const firstMetadata = await metadata(props())
    assert.equal(firstMetadata.alternates?.canonical, first)
    assert.equal(firstMetadata.openGraph?.url, first)
    const empty = renderToStaticMarkup(await page(props()))
    assert.doesNotMatch(empty, /<article/)
    const headings = path === '/news' ? ['<h1', '<h2', '<h2', '<h2'] : ['<h1', '<h2', '<h2']
    assert.deepEqual(empty.match(/<h[1-6]\b/g), headings)
    if (path === '/news') assert.match(empty, /Скинути фільтр/)
    reads = 0
    await expectFirst('2')
    total = 6
    for (const value of ['', '0', '1', '-1', '2', '02', '2.5', '2abc', 'abc', '999', '9'.repeat(100), ['2', '3']]) {
      await expectFirst(value)
    }
    assert.equal(reads, 0)
    total = 7
    const html = renderToStaticMarkup(await page(props('2')))
    assert.deepEqual(html.match(/<h[1-6]\b/g), headings)
    if (path === '/news') {
      assert.doesNotMatch(html, /<aside|has-recent/)
      assert.ok(html.includes(first))
    }
    assert.match(html, /Сьомий запис/)
    const secondMetadata = await metadata(props('2'))
    assert.equal(secondMetadata.openGraph?.url, secondMetadata.alternates?.canonical)
    const url = new URL(String(secondMetadata.alternates?.canonical), 'https://example.org')
    assert.equal(url.pathname, path)
    assert.equal(url.searchParams.get('page'), '2')
    assert.equal(url.searchParams.get('category'), path === '/news' ? category : null)
    await expectFirst('3')
  }
  console.log('News and events pagination OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
