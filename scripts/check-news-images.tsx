import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '@/app/(front)/page'
import NewsPage from '@/app/(front)/news/page'
import { categoryList, visibleCategories } from '@/app/(front)/news/category-list'
import NewsDetailPage from '@/app/(front)/news/[slug]/page'
import { NEWS_CATEGORIES_QUERY, NEWS_COUNT_QUERY, NEWS_PAGINATED_QUERY, NEWS_RECENT_QUERY } from '@/app/(front)/news/queries'
import { NewsMagazine, ServicePoster } from '@/app/(front)/components/HomeUpdates'
import { serviceSchedule } from '@/lib/service-schedule'
import { client } from '@/sanity/lib/client'
import { NEWS_QUERY } from '@/sanity/lib/queries'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  assert.deepEqual(categoryList({
    categories: ['Свята', 'Молодь', 'Свята', null, 'Богослужіння'],
    priority: ['Немає', 'Свята', 'Свята'],
  }), [
    { name: '', count: 5 }, { name: 'Свята', count: 2 },
    { name: 'Богослужіння', count: 1 }, { name: 'Молодь', count: 1 },
  ])
  const widths = [80, 110, 65, 150]
  assert.deepEqual(visibleCategories(widths, 465, 20, 50, 3), [true, true, true, true])
  assert.deepEqual(visibleCategories(widths, 350, 20, 50, 3), [true, false, false, true])
  assert.deepEqual(visibleCategories(widths, 350, 20, 50, 0), [true, true, false, false])
  assert.match(NEWS_PAGINATED_QUERY, /order\(publishedAt desc, _id asc\)/)
  assert.match(NEWS_RECENT_QUERY, /order\(publishedAt desc, _id asc\)/)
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
    if (query === NEWS_CATEGORIES_QUERY) return { categories: ['Свята', 'Соціальне служіння'] }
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
    assert.match(list, /class="feature-title"/)
    assert.ok(list.includes(`/news?category=${encodeURIComponent('Соціальне служіння')}`))
    assert.ok(list.indexOf('news-categories') < list.indexOf('<article'))
    assert.ok(list.indexOf('news-recent') < list.indexOf('news-invite'))
    const aside = list.split('<aside')[1]
    assert.doesNotMatch(aside, /href="\/news\/meeting"/)
    assert.match(aside, /href="\/news\/other"/)
    for (const width of [280, 1200]) assert.equal(list.includes(`w%3D${width}`), image === photo)
    const home = await HomePage()
    const magazine = React.Children.toArray(home.props.children).find(
      (child) => React.isValidElement(child) && child.type === NewsMagazine,
    )
    assert.ok(magazine)
    const html = renderToStaticMarkup(magazine)
    assert.match(html, /Зустріч/)
    assert.match(html, /href="\/news\/meeting"/)
    assert.doesNotMatch(html, /placeholder\.jpg/)
    assert.equal(html.includes('0123456789abcdef'), image === photo)
    const article = await detail()
    assert.match(list, /class="page-hero /)
    assert.doesNotMatch(list, /backdrop-filter|backdropFilter/)
    assert.doesNotMatch(article, /page-hero/)
    assert.equal(article.match(/<h1\b/g)?.length, 1)
    assert.match(article, /<h1 class="page-title">Зустріч<\/h1>/)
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
    assert.doesNotMatch(article, /news-album|Фотогалерея/)
    assert.match(article, /Текст новини/)
  }
  news.image = null
  assert.equal(renderToStaticMarkup(<NewsMagazine news={[]} />), '')
  assert.match(NEWS_QUERY, /order\(publishedAt desc, _id asc\)\[0\.\.\.5\]/)
  const stories = Array.from({ length: 5 }, (_, i) => ({
    ...news, _id: String(i), slug: 'post-' + i, image: null, mainCategory: null, ministry: null,
  }))
  const journal = renderToStaticMarkup(
    <NewsMagazine news={stories} copy={{ preTitle: 'Вісник', title: 'Життя церкви', archiveLabel: 'Архів' }} />,
  )
  assert.match(journal, /Вісник.*Життя церкви.*Архів/)
  assert.deepEqual(journal.match(/href="\/news\/post-\d"/g), stories.map(item => `href="/news/${item.slug}"`))
  assert.equal(journal.match(/Текст новини/g)?.length, 1)
  assert.doesNotMatch(journal, /<details|<button|undefined/)
  const address = { city: 'Борислав', street: 'вул. Тестова, 1' }
  const empty = renderToStaticMarkup(<ServicePoster services={[]} address={address} />)
  assert.match(empty, /Уточніть час богослужінь.*Контакти/)
  assert.doesNotMatch(empty, /Запланувати візит/)
  const { services } = serviceSchedule([
    { day: 'Субота', time: '23:00', endTime: '02:00', endsNextDay: true, label: 'Молитва' },
    { day: 'Неділя', time: '25:00' },
  ])
  const poster = renderToStaticMarkup(
    <ServicePoster services={services} address={address} copy={{ title: 'Зустрічі', visitLabel: 'Завітати' }} />,
  )
  assert.match(poster, /Зустрічі.*Субота.*23:00.*02:00.*наступного дня.*Молитва/)
  assert.match(poster, /Борислав, вул. Тестова, 1.*href="\/contact".*Завітати.*href="\/contact#map"/)
  assert.doesNotMatch(poster, /25:00/)
  news.gallery = [null, broken, { ...photo, alt: 'Фото зустрічі' }]
  const gallery = await detail()
  assert.match(gallery, /alt="Фото зустрічі"/)
  assert.equal(gallery.match(/aria-haspopup="dialog"/g)?.length, 1)
  assert.match(gallery, /news-body.*Текст новини.*news-album.*data-count="1"/s)
  assert.doesNotMatch(gallery, /news-lead|news-portrait/)

  Object.assign(news, {
    mainCategory: 'Подія', categories: ['Свято', 'Молодь'],
    image: photo, imageDimensions: { width: 600, height: 800 },
    gallery: Array.from({ length: 11 }, (_, i) => ({
      ...photo, _key: String(i), alt: `Кадр ${i + 1}`,
      asset: { _ref: `image-${String(i).padStart(40, 'a')}-800x600-jpg` },
    })),
    body: ['Вступ', 'Цитата»', 'Завершення'].map((text, i) => ({
      _type: 'block', _key: String(i), style: i === 1 ? 'blockquote' : 'normal', markDefs: [],
      children: [{ _type: 'span', _key: 'text', marks: i === 1 ? ['strong'] : [], text }],
    })),
  })
  const combined = (await detail()).split('<article')[1]
  assert.ok(combined.includes(`href="/news?category=${encodeURIComponent('Подія')}"`))
  assert.match(combined, /news-lead.*<time.*Свято · Молодь.*news-portrait.*news-body.*Вступ.*<blockquote>«<strong[^>]*>Цитата»<\/strong><\/blockquote>.*Завершення.*news-album.*Повернутися до новин/s)
  assert.equal(combined.match(/Вступ/g)?.length, 1)
  assert.equal(combined.match(/aria-haspopup="dialog"/g)?.length, 11)
  const heading = combined.match(/<h2 id="news-gallery-title".*?<\/h2>/s)?.[0] ?? ''
  assert.equal(heading.match(/alt=""/g)?.length, 2)
  assert.doesNotMatch(heading, /0123456789abcdef/)
  assert.deepEqual(combined.match(/alt="Кадр \d+"/g), Array.from({ length: 10 }, (_, i) => `alt="Кадр ${i + 1}"`))
  console.log('News images OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
