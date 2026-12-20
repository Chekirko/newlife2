import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '@/app/(front)/page'
import NewsPage from '@/app/(front)/news/page'
import NewsDetailPage from '@/app/(front)/news/[slug]/page'
import { NEWS_CATEGORIES_QUERY, NEWS_COUNT_QUERY, NEWS_PAGINATED_QUERY, NEWS_RECENT_QUERY } from '@/app/(front)/news/queries'
import { NewsSlider } from '@/components/sections/NewsSlider'
import { client } from '@/sanity/lib/client'
import { NEWS_QUERY } from '@/sanity/lib/queries'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const dimensions = { width: 800, height: 600 }
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' }, dimensions }
  const broken = { asset: { _ref: 'broken' }, dimensions }
  const news = {
    _id: '1', title: 'Зустріч', slug: 'meeting', publishedAt: '2026-12-01T10:00:00Z',
    text: 'Текст новини', image: null as unknown, gallery: [] as unknown[],
  }
  mock.method(client, 'fetch', async (query: string, params?: { slug?: string }) => {
    if (params?.slug === news.slug) return news
    if (query === NEWS_COUNT_QUERY) return 1
    if (query === NEWS_CATEGORIES_QUERY) return ['Свята']
    if (query === NEWS_QUERY || query === NEWS_PAGINATED_QUERY) return [news]
    if (query === NEWS_RECENT_QUERY) return [news, { ...news, _id: '2', slug: 'other' }]
    return []
  })
  const detail = async () => renderToStaticMarkup(await NewsDetailPage({ params: Promise.resolve({ slug: news.slug }) }))
  for (const image of [null, {}, broken, photo]) {
    news.image = image
    const list = renderToStaticMarkup(await NewsPage({ searchParams: Promise.resolve({}) }))
    assert.deepEqual(list.match(/<h[1-6]\b/g), ['<h1', '<h2', '<h2', '<h2', '<h2'])
    assert.doesNotMatch(list, /placeholder\.jpg/)
    assert.match(list, /href="\/news\/meeting"/)
    const aside = list.split('<aside')[1]
    assert.doesNotMatch(aside, /href="\/news\/meeting"/)
    assert.match(aside, /href="\/news\/other"/)
    for (const width of [140, 1200]) assert.equal(list.includes(`w%3D${width}`), image === photo)
    const home = await HomePage()
    const slider = React.Children.toArray(home.props.children).find(
      (child) => React.isValidElement(child) && child.type === NewsSlider,
    )
    assert.ok(slider)
    const html = renderToStaticMarkup(slider)
    assert.match(html, /Зустріч/)
    assert.doesNotMatch(html, /placeholder\.jpg/)
    assert.equal(html.includes('0123456789abcdef'), image === photo)
    const article = await detail()
    const trail = article.match(/<nav aria-label="Хлібні крихти">(.*?)<\/nav>/)?.[1]
    assert.ok(trail)
    assert.deepEqual(trail.match(/href="[^"]+"/g), ['href="/"', 'href="/news"'])
    assert.equal(trail.match(/<li\b/g)?.length, 3)
    assert.equal(trail.match(/aria-hidden="true">\/</g)?.length, 2)
    assert.match(trail, /aria-current="page"[^>]*>Зустріч</)
    const data = JSON.parse(article.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? '')
    assert.equal(data['@type'], 'NewsArticle')
    assert.equal('image' in data, image === photo)
    assert.equal(article.includes('aria-haspopup="dialog"'), image === photo)
    assert.match(article, /Текст новини/)
  }
  news.image = null
  news.gallery = [null, broken, { ...photo, alt: 'Фото зустрічі' }]
  const gallery = await detail()
  assert.match(gallery, /alt="Фото зустрічі"/)
  assert.equal(gallery.match(/aria-haspopup="dialog"/g)?.length, 1)
  console.log('News images OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
