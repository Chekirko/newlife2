import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FeaturedSermon } from '@/app/(front)/components/FeaturedSermon'
import { MediaCard } from '@/app/(front)/media/components/MediaCard'
import MediaPage from '@/app/(front)/media/page'
import PhotosPage from '@/app/(front)/media/photos/page'
import { MEDIA_CATEGORIES_QUERY, MEDIA_SEARCH_QUERY } from '@/app/(front)/media/queries'
import { toMediaCard, type RawMediaItem } from '@/lib/media'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const empty: RawMediaItem = {
    _id: '1', title: 'Проповідь', category: 'проповідь', youtubeUrl: null, scripture: null,
    description: null, date: null, image: null, speaker: null, tags: null,
  }
  const video = { ...empty, youtubeUrl: 'https://youtu.be/EczKdeesJUw' }
  const broken = { asset: { _ref: 'broken' } }
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  for (const source of [empty, video]) {
    for (const image of [null, broken, photo]) {
      const item = toMediaCard({ ...source, image })
      if (image === photo) assert.match(item.thumbnailUrl ?? '', /cdn\.sanity\.io/)
      else if (source === video) assert.match(item.thumbnailUrl ?? '', /EczKdeesJUw\/hqdefault\.jpg$/)
      else assert.equal(item.thumbnailUrl, null)
      for (const element of [
        <MediaCard key="card" item={item} onPlay={() => {}} />,
        <FeaturedSermon key="featured" sermon={item} />,
      ]) {
        const html = renderToStaticMarkup(element)
        assert.doesNotMatch(html, /placeholder\.jpg/)
        assert.equal(html.includes('<img'), Boolean(item.thumbnailUrl))
        assert.equal(html.includes('fa-play'), source === video)
        assert.match(html, /Проповідь/)
        if (element.type === MediaCard) {
          const titleId = html.match(/<h2\b[^>]* id="([^"]+)"[^>]*>Проповідь<\/h2>/)?.[1]
          assert.ok(titleId)
          assert.equal(html.match(/<button\b/g)?.length, 1)
          assert.equal(html.match(/<button\b[^>]* aria-labelledby="([^"]+)"/)?.[1], titleId)
          assert.ok(html.includes('aria-disabled="' + !item.youtubeId + '"'))
          assert.equal(html.includes('Відео недоступне'), !item.youtubeId)
          assert.equal(html.includes('aria-haspopup="dialog"'), Boolean(item.youtubeId))
          assert.doesNotMatch(html, /<p[^>]*><\/p>|line-clamp/)
          assert.doesNotMatch(html, /<button\b[^>]*>.*?<h2\b/s)
        }
      }
    }
  }
  const items = [empty, { ...video, _id: '2', image: broken }, { ...video, _id: '3', image: photo }]
  mock.method(client, 'fetch', async (query: string, params?: { categories: { name: string }[] }) => {
    if (query === MEDIA_SEARCH_QUERY) return items
    if (query === MEDIA_CATEGORIES_QUERY) {
      return params?.categories.map(category => ({
        ...category, count: items.filter(item => !category.name || item.category === category.name).length,
      }))
    }
    return []
  })
  const page = await MediaPage({ searchParams: Promise.resolve({}) })
  const results = renderToStaticMarkup(page)
  assert.match(results, /aria-pressed="true">Всі/)
  assert.match(results, /class="media-byline">.*?проповідь/)
  const filtered = renderToStaticMarkup(await MediaPage({ searchParams: Promise.resolve({ category: 'проповідь' }) }))
  assert.match(filtered, /aria-pressed="true">Проповіді/)
  assert.doesNotMatch(filtered, /class="media-byline"/)
  assert.match(filtered, /Скинути/)
  const full = renderToStaticMarkup(
    <MediaCard item={{ ...toMediaCard(video), speaker: 'Ім’я', date: '12 червня 2026',
      description: 'Докладний опис', tags: ['віра', 'любов'] }} showCategory={false} onPlay={() => {}} />,
  )
  assert.match(full, /12 червня 2026.*Ім’я.*Докладний опис.*віра · любов/)
  assert.doesNotMatch(full, />проповідь</)
  assert.deepEqual(results.match(/<h[1-6]\b/g), ['<h1', '<h2', '<h2', '<h2'])
  const ids = [...results.matchAll(/<h2\b[^>]* id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, 3, 'Cards with identical titles need distinct IDs')
  const script = React.Children.toArray(page.props.children).find(
    (child) => React.isValidElement(child) && child.type === 'script',
  )
  assert.ok(script)
  const { itemListElement } = JSON.parse(renderToStaticMarkup(script).replace(/^<script[^>]*>|<\/script>$/g, ''))
  assert.equal(itemListElement.length, 2)
  assert.match(itemListElement[0].item.thumbnailUrl, /img\.youtube\.com/)
  assert.match(itemListElement[1].item.thumbnailUrl, /cdn\.sanity\.io/)
  items.length = 0
  const noResults = renderToStaticMarkup(await MediaPage({ searchParams: Promise.resolve({ q: 'zzz' }) }))
  assert.deepEqual(noResults.match(/<h[1-6]\b/g), ['<h1', '<h2'])
  assert.match(noResults, /<h2\b[^>]*>Нічого не знайдено<\/h2>/)
  const emptyGallery = renderToStaticMarkup(await PhotosPage())
  assert.deepEqual(emptyGallery.match(/<h[1-6]\b/g), ['<h1', '<h2'])
  assert.match(emptyGallery, /<h2\b[^>]*>Поки немає фото<\/h2>/)
  console.log('Media covers OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
