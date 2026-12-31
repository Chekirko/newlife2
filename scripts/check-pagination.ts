import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import NewsPage, { generateMetadata as newsMetadata } from '@/app/(front)/news/page'
import EventsPage, { generateMetadata as eventsMetadata } from '@/app/(front)/events/page'
import { NEWS_CATEGORIES_QUERY, NEWS_COUNT_QUERY, NEWS_MINISTRY_TITLE_QUERY, NEWS_PAGINATED_QUERY, NEWS_RECENT_QUERY } from '@/app/(front)/news/queries'
import { EVENTS_SUMMARY_QUERY, EVENTS_PAGINATED_QUERY } from '@/app/(front)/events/queries'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  let total = 0
  let reads = 0
  let ministry = ''
  let calendar: { _id: string; startDate: string; current: boolean; type: string; title: string; slug: string }[] = []
  const category = 'Свята & зустрічі'
  mock.method(client, 'fetch', async (query: string, params: Record<string, unknown>) => {
    if (query === NEWS_CATEGORIES_QUERY) return { categories: total ? [category] : [] }
    if (ministry) assert.ok(query !== NEWS_CATEGORIES_QUERY && query !== NEWS_RECENT_QUERY)
    if (query === NEWS_MINISTRY_TITLE_QUERY) return params.ministry === 'youth' ? 'Молодіжне служіння' : null
    if (query === NEWS_COUNT_QUERY || query === NEWS_PAGINATED_QUERY) {
      assert.equal(params.category, ministry ? '' : category)
      assert.equal(params.ministry, ministry)
    }
    if (query === NEWS_COUNT_QUERY) return total
    if (query === EVENTS_SUMMARY_QUERY) return {
      total, current: calendar.filter(item => item.current).length, featuredId: calendar[0]?._id ?? null,
    }
    if (query === EVENTS_PAGINATED_QUERY && calendar.length) {
      assert.equal(params.featuredId, calendar[0]._id)
      assert.equal(Number(params.end) - Number(params.start), 6)
      return calendar.slice(Number(params.start), Number(params.end))
    }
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
    assert.deepEqual(html.match(/<h[1-6]\b/g), path === '/news' ? headings : ['<h1', '<h2', '<h3', '<h4', '<h2'])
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
  ministry = 'youth'
  total = 14
  const filtered = (page?: string) => ({ searchParams: Promise.resolve({ ministry, category, page }) })
  const filteredHtml = renderToStaticMarkup(await NewsPage(filtered('2')))
  assert.match(filteredHtml, /Молодіжне служіння/)
  assert.match(filteredHtml, /href="\/news\?ministry=youth"/)
  assert.match(filteredHtml, /href="\/news\?page=3&amp;ministry=youth"/)
  assert.match(filteredHtml, /href="\/news"><span>Усі новини церкви<\/span><\/a>/)
  assert.doesNotMatch(filteredHtml, /category=|news-recent/)
  assert.equal((await newsMetadata(filtered('2'))).alternates?.canonical, '/news?page=2&ministry=youth')
  await assert.rejects(NewsPage(filtered('4')), { digest: 'NEXT_REDIRECT;replace;/news?ministry=youth;307;' })
  total = 0
  assert.match(renderToStaticMarkup(await NewsPage(filtered())), /Новин не знайдено/)
  ministry = 'deleted'
  await assert.rejects(NewsPage(filtered()), { digest: 'NEXT_REDIRECT;replace;/news;307;' })
  ministry = ''
  calendar = Array.from({ length: 121 }, (_, i) => ({
    _id: String(i), title: `Зустріч ${i}`, slug: `meeting-${i}`,
    current: i < 13, type: i === 1 ? 'оголошення' : 'подія',
    startDate: i < 13 ? '2026-12-31T22:30:00Z' : '2026-03-01T08:00:00Z',
  }))
  total = calendar.length
  const render = async (number: number) => renderToStaticMarkup(await EventsPage({
    searchParams: Promise.resolve({ page: number === 1 ? undefined : String(number) }),
  }))
  const pages = await Promise.all(Array.from({ length: 21 }, (_, i) => render(i + 1)))
  assert.deepEqual(Array.from(pages.join('').matchAll(/<article[^>]*>[\s\S]*?href="\/events\/(meeting-\d+)"/g), m => m[1]),
    calendar.map(item => item.slug))
  assert.equal(pages.join('').match(/Найближча подія/g)?.length, 1)
  assert.match(pages[0], /Далі в календарі/)
  assert.match(pages[0], /Оголошення/)
  assert.match(pages[0], /href="\/events\?page=3#archive"/)
  assert.match(pages[0], /січень <small>2027/)
  assert.match(pages[0], /<strong>00:30<\/strong>/)
  assert.match(pages[2], /href="#archive"/)
  assert.match(pages[2], /id="archive"/)
  assert.match(pages[10], /href="\/events#events-list"/)
  assert.match(pages[10], /href="\/events\?page=21#events-list"/)
  assert.match(pages[10], /aria-current="page"/)
  assert.match(pages[10], /aria-label="Перша сторінка"/)
  assert.match(pages[10], /aria-label="Остання сторінка"/)
  assert.match(pages[10], /11<span class="event-total"> з 21/)
  assert.doesNotMatch(pages[20], /rel="next"|До архіву|Найближча подія/)
  calendar[12].current = false
  assert.match(await render(1), /href="\/events\?page=3#archive"/)
  assert.doesNotMatch(await render(3), /До архіву|Далі в календарі/)
  console.log('News and events pagination OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
