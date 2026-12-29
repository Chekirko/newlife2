import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import MinistryDetailPage from '@/app/(front)/ministries/[slug]/page'
import { MinistryGridSection } from '@/app/(front)/ministries/components/MinistryGrid'
import { MINISTRY_BY_SLUG_QUERY, MINISTRY_NEWS_QUERY, OTHER_MINISTRIES_QUERY } from '@/app/(front)/ministries/[slug]/queries'
import { client } from '@/sanity/lib/client'

// The standalone tsx runner uses the classic JSX runtime for page components.
Object.assign(globalThis, { React })
// Standalone SSR runs outside Next's configured image loader.
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const first = { _id: '1', name: 'Анна', slug: 'anna', photo }
  const second = { _id: '2', name: 'Іван', slug: 'ivan', photo }
  const ministry = { title: 'Хор', slug: 'choir', leaders: [] as unknown, image: undefined as unknown, gallery: [] as unknown[] }
  const news: unknown[] = []
  mock.method(client, 'fetch', async (query: string) => {
    if (query === MINISTRY_BY_SLUG_QUERY) return ministry
    if (query === MINISTRY_NEWS_QUERY) return news
    if (query === OTHER_MINISTRIES_QUERY) return [{ _id: '1', title: 'Молодь', slug: 'youth' }]
    return []
  })
  async function render() {
    return renderToStaticMarkup(await MinistryDetailPage({ params: Promise.resolve({ slug: ministry.slug }) }))
  }

  for (const leaders of [undefined, null, [], [null], [{ ...first, slug: ' ' }, { ...second, name: null }]]) {
    ministry.leaders = leaders
    const html = await render()
    assert.match(html, /<h1 class="page-title">Хор<\/h1>/)
    assert.doesNotMatch(html, /page-hero|aspect-ratio:16/)
    assert.deepEqual(html.match(/<h[1-6]\b/g), ['<h1', '<h2'])
    assert.match(html, /aria-label="Інші служіння"/)
    assert.match(html, /aria-expanded="false" aria-controls="ministry-links"/)
    assert.equal(html.match(/href="\/ministries\/youth"/g)?.length, 1)
    assert.doesNotMatch(html, /Хочете долучитися|Написати нам|href="\/contact"|Новини служіння/)
    assert.doesNotMatch(html, /Відповідальн|href="\/team\//)
  }
  ministry.leaders = [null, first, null]
  const single = await render()
  assert.match(single, /Відповідальний за служіння/)
  assert.match(single, /<h3\b[^>]*>Анна<\/h3>/)
  assert.match(single, /Профіль/)
  assert.doesNotMatch(single, /href="\/contact"/)
  assert.equal(single.match(/href="\/team\/[^"]+"/g)?.join(), 'href="/team/anna"')

  ministry.leaders = [second, null, first]
  const multiple = await render()
  assert.match(multiple, /<h2\b[^>]*>Відповідальні за служіння<\/h2>/)
  assert.deepEqual(multiple.match(/<h[1-6]\b/g), ['<h1', '<h2', '<h2', '<h3', '<h3'])
  assert.deepEqual(multiple.match(/href="\/team\/[^"]+"/g), ['href="/team/ivan"', 'href="/team/anna"'])
  console.log('Ministry leader references OK')

  const broken = { asset: { _ref: 'invalid' } }
  const card = { _id: 'choir', title: ministry.title, slug: ministry.slug, shortDescription: '', order: 1 }
  const grid = renderToStaticMarkup(
    <MinistryGridSection description="Оберіть служіння" items={[
      { ...card, image: broken },
      { ...card, _id: 'kids', title: 'Дитяче служіння', slug: 'kids', image: photo },
    ]} />,
  )
  assert.match(grid, /<p\b[^>]*>Оберіть служіння<\/p>/)
  assert.deepEqual(grid.match(/<h[1-6]\b/g), ['<h2', '<h2'])
  assert.deepEqual(grid.match(/href="\/ministries\/[^"]+"/g), ['href="/ministries/choir"', 'href="/ministries/kids"'])
  assert.match(grid, /<h2\b[^>]*>Хор<\/h2>/)
  assert.match(grid, /<h2\b[^>]*>Дитяче служіння<\/h2>/)
  assert.equal(grid.match(/<img /g)?.length, 1)
  assert.match(grid, /<img [^>]*alt=""/)
  assert.doesNotMatch(grid, /bg-grad-readable|Чим ми займаємося|Напрями діяльності/)
  news.push({ _id: 'news', title: 'Концерт', slug: 'concert', publishedAt: '2026-01-01', image: broken })
  ministry.gallery = [null, {}, broken]
  for (const image of [null, {}, broken]) {
    ministry.image = image
    ministry.leaders = [{ ...first, photo: image }]
    const html = await render()
    assert.match(html, /href="\/team\/anna"/)
    assert.match(html, /Концерт/)
    assert.doesNotMatch(html, /placeholder\.jpg|Фотогалерея|aria-haspopup="dialog"|cdn\.sanity\.io/)
  }
  ministry.gallery.push({ ...photo, _key: 'valid' })
  ministry.leaders = [{ ...first, photo: null }, second]
  const mixed = await render()
  assert.equal(mixed.match(/aria-haspopup="dialog"/g)?.length, 1)
  assert.match(mixed, /Фотогалерея/)
  const album = (html: string) => html.match(/<h2 [^>]*><span aria-hidden="true"[^>]*>.*?<\/span>Фотогалерея<\/h2>/s)?.[0] ?? ''
  assert.equal(album(mixed).match(/<img /g)?.length, 1)
  assert.match(album(mixed), /alt=""/)
  assert.doesNotMatch(album(mixed), /border-l-|<button/)
  assert.match(mixed, /alt="Іван"/)
  assert.doesNotMatch(mixed, /alt="Анна"/)
  ministry.image = photo
  assert.equal((await render()).match(/aria-haspopup="dialog"/g)?.length, 2)
  ministry.gallery.push({ ...photo, _key: 'repeat' })
  assert.equal(album(await render()).match(/<img /g)?.length, 1)
  for (let i = 1; i <= 8; i++) {
    ministry.gallery.push({ _key: String(i), asset: { _ref: `image-${String(i).repeat(40)}-800x600-jpg` } })
  }
  const many = await render()
  assert.equal(album(many).match(/<img /g)?.length, 2)
  assert.equal(many.match(/aria-haspopup="dialog"/g)?.length, 8) // Main photo + seven tiles
  console.log('Ministry images OK')

  assert.doesNotMatch(mixed, /<blockquote/)
  Object.assign(ministry, { bibleQuoteText: 'Невпинно моліться!', bibleQuoteReference: '1 Солунян 5:17' })
  const verse = (await render()).match(/<figure\b[^>]*><svg aria-hidden="true".*?<\/figure>/s)?.[0] ?? ''
  assert.match(verse, /<blockquote[^>]*>Невпинно моліться!<\/blockquote><figcaption[^>]*>1 Солунян 5:17<\/figcaption>/)
  assert.doesNotMatch(verse, /border-l-|bg-gray-50/)
  Object.assign(ministry, {
    bibleQuoteReference: null,
    fullDescription: [{
      _type: 'block', _key: 'verse', style: 'blockquote', markDefs: [],
      children: [{ _type: 'span', _key: 'words', text: 'Співайте Господу нову пісню', marks: ['em'] }],
    }],
  })
  const ministryQuotes = await render()
  assert.equal(ministryQuotes.match(/<figure\b[^>]*><svg aria-hidden="true"/g)?.length, 2)
  assert.match(ministryQuotes, /<blockquote[^>]*><em[^>]*>Співайте Господу нову пісню<\/em>/)
  assert.doesNotMatch(ministryQuotes, /<figcaption/)
  const [description, sections] = ministryQuotes.split('<div class="container-larexa ministry-sections">')
  assert.match(description, /Співайте Господу нову пісню/)
  assert.doesNotMatch(description, /Невпинно моліться|Відповідальні за служіння|Фотогалерея/)
  assert.match(sections, /Невпинно моліться!.*Відповідальні за служіння.*Фотогалерея.*Новини служіння/s)
  console.log('Ministry Bible and Portable Text quotes OK')

  assert.match(MINISTRY_NEWS_QUERY, /\$slug in ministries\[\]->slug.current/)
  assert.match(MINISTRY_NEWS_QUERY, /order\(publishedAt desc, _id asc\)\[0\.\.\.5\]/)
  assert.match(mixed, /href="\/news\?ministry=choir"/)
  assert.ok(mixed.indexOf('Фотогалерея') < mixed.indexOf('Новини служіння'))
  for (let i = 2; i <= 5; i++) {
    news.push({ _id: String(i), title: 'Зустріч', slug: 'post-' + i, publishedAt: '2025-12-01', image: photo })
  }
  const stories = await render()
  assert.equal(stories.match(/Читати новину/g)?.length, 1)
  assert.deepEqual(stories.match(/href="\/news\/[^"]+"/g),
    ['concert', 'post-2', 'post-3', 'post-4', 'post-5'].map(slug => `href="/news/${slug}"`))
  console.log('Ministry news OK')
}

void check()
