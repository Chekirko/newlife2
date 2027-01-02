import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '@/app/(front)/page'
import { HomeEvents, ImportantEvent } from '@/app/(front)/components/HomeEvents'
import { HomeHero } from '@/app/(front)/components/HomeHero'
import { ServicePoster } from '@/app/(front)/components/HomeUpdates'
import { CommunityLife } from '@/app/(front)/components/CommunityLife'
import EventsPage from '@/app/(front)/events/page'
import EventDetailPage, { generateMetadata } from '@/app/(front)/events/[slug]/page'
import {
  EVENT_BY_SLUG_QUERY, EVENTS_QUERY, EVENTS_SUMMARY_QUERY, EVENTS_PAGINATED_QUERY,
} from '@/app/(front)/events/queries'
import { client } from '@/sanity/lib/client'
import { CHURCH } from '@/lib/church'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const event = {
    _id: '1', slug: 'meeting', title: 'Зустріч', type: 'подія', current: true,
    location: CHURCH.name as string | null,
    startDate: '2026-12-20T09:00:00Z', description: 'Запрошуємо', image: null as unknown,
  }
  let count = 1
  let important = false
  mock.method(client, 'fetch', async (query: string) => {
    if (query === EVENT_BY_SLUG_QUERY) return event
    if (query === EVENTS_SUMMARY_QUERY) return {
      total: 1, current: Number(event.current), featuredId: event.current ? event._id : null,
    }
    if (query === EVENTS_PAGINATED_QUERY) return [event]
    if (query === EVENTS_QUERY) return {
      upcoming: Array.from({ length: count }, (_, i) => ({ ...event, _id: String(i) })),
      important: important ? { ...event, title: 'Важлива зустріч', slug: 'special' } : null,
    }
    return []
  })
  for (const image of [null, {}, { asset: { _ref: 'broken' } }, photo]) {
    event.image = image
    const list = renderToStaticMarkup(await EventsPage({ searchParams: Promise.resolve({}) }))
    assert.deepEqual(list.match(/<h[1-6]\b/g), ['<h1', '<h2', '<h2'])
    const detail = renderToStaticMarkup(await EventDetailPage({ params: Promise.resolve({ slug: event.slug }) }))
    assert.match(list, /class="page-hero /)
    assert.doesNotMatch(list, /backdrop-filter|backdropFilter/)
    assert.doesNotMatch(detail, /page-hero/)
    assert.equal(detail.match(/<h1\b/g)?.length, 1)
    assert.match(detail, /<h1 class="page-title">Зустріч<\/h1>/)
    const trail = detail.match(/<nav aria-label="Хлібні крихти">(.*?)<\/nav>/)?.[1]
    assert.ok(trail)
    assert.deepEqual(trail.match(/href="[^"]+"/g), ['href="/"', 'href="/events"'])
    assert.match(trail, /aria-current="page"[^>]*>Зустріч</)
    const data = JSON.parse(detail.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? '')
    assert.equal('image' in data, image === photo)
    assert.equal(data.location.address.streetAddress, CHURCH.address.street)
    assert.ok(detail.includes(CHURCH.address.full))
    assert.equal(detail.includes('q=100'), image === photo)
    const article = detail.split('<article')[1]
    assert.equal(article.includes('news-lead'), image === photo)
    assert.equal(article.includes('aria-haspopup="dialog"'), image === photo)
    assert.doesNotMatch(article, /news-portrait|news-album|Архів/)
    assert.match(article, /news-label">Подія<.*<time dateTime="2026-12-20T09:00:00Z">20 грудня 2026, 11:00<.*Місце.*news-body.*Запрошуємо.*href="\/events".*Повернутися до подій/is)
    assert.doesNotMatch(list, /placeholder\.jpg/)
    assert.match(list, /href="\/events\/meeting"/)
    assert.doesNotMatch(list, /<aside/)
    assert.match(list, /Найближча подія/)
    assert.ok(list.includes(CHURCH.name))
    assert.equal(list.includes('w%3D900'), image === photo)
    assert.equal(list.includes('aria-haspopup="dialog"'), image === photo)
    assert.match(list, /<span>Детальніше<\/span> <span aria-hidden="true">→<\/span>/)
    assert.match(list, /<span>Написати нам<\/span> <span aria-hidden="true">→<\/span>/)
    for (count of [0, 1, 2, 3]) {
      important = count === 3
      const home = await HomePage()
      const children = React.Children.toArray(home.props.children).filter(React.isValidElement)
      const position = (type: React.ElementType) => children.findIndex(child => child.type === type)
      const index = position(HomeEvents)
      assert.ok(index > 0)
      assert.equal(index, position(ServicePoster) + 1)
      assert.equal(index + 1, position(CommunityLife))
      assert.equal(position(ImportantEvent), important ? position(HomeHero) + 1 : -1)
      if (important) {
        const notice = renderToStaticMarkup(children[position(ImportantEvent)])
        assert.match(notice, /Важливо.*20 грудня 2026, 11:00.*href="\/events\/special".*Важлива зустріч/s)
      }
      const html = renderToStaticMarkup(children[index])
      if (!count) {
        assert.equal(html, '')
        continue
      }
      assert.equal(html.match(/<article/g)?.length, count)
      assert.match(html, count === 1 ? /Найближча подія/ : /Найближчі події/)
      assert.match(html, /Не пропустіть.*20 грудня 2026, 11:00.*Зустріч.*Усі події/s)
      assert.doesNotMatch(html, /placeholder\.jpg|object-cover|Важлива зустріч/)
      assert.equal(html.includes('0123456789abcdef'), image === photo)
      assert.equal(html.includes('aria-haspopup="dialog"'), image === photo)
      assert.equal(html.includes('object-contain'), image === photo)
    }
  }
  const detail = async () => renderToStaticMarkup(await EventDetailPage({ params: Promise.resolve({ slug: event.slug }) }))
  for (const location of [null, ' ', 'Інша зала']) {
    event.location = location
    const html = await detail()
    assert.doesNotMatch(html, /"@type":"Event"/)
    assert.ok(!html.includes(CHURCH.address.street))
    if (location?.trim()) assert.ok(html.includes(location))
    else assert.doesNotMatch(html, /Місце/)
  }
  event.location = CHURCH.address.full
  event.type = 'оголошення'
  const announcement = await detail()
  assert.doesNotMatch(announcement, /"@type":"Event"/)
  assert.match(announcement, /news-label">Оголошення</)
  event.type = 'подія'
  event.current = false
  const archive = await detail()
  assert.doesNotMatch(archive, /"@type":"Event"/)
  assert.match(archive, /Архів/)
  const props = { params: Promise.resolve({ slug: event.slug }) }
  assert.equal((await generateMetadata(props)).description, event.description)
  event.description = ' '
  event.location = 'Інша зала'
  assert.equal((await generateMetadata(props)).description, 'Зустріч — 20 грудня 2026, 11:00, Інша зала')
  event.location = null
  assert.equal((await generateMetadata(props)).description, 'Зустріч — 20 грудня 2026, 11:00')
  assert.match(renderToStaticMarkup(await EventsPage({ searchParams: Promise.resolve({}) })), /Архів/)
  assert.match(await detail(), /news-body[^"]*empty:hidden"><\/div>/)
  Object.assign(event, {
    tag: 'Свято', imageDimensions: { width: 512, height: 640 },
    description: 'Короткий опис',
    body: [{
      _type: 'block', _key: 'quote', style: 'blockquote', markDefs: [],
      children: [{ _type: 'span', _key: 'text', marks: ['strong'], text: 'Повний текст' }],
    }],
  })
  const portrait = await detail()
  assert.match(portrait, /news-lead.*Архів · Свято.*<time.*news-portrait.*news-body.*<blockquote><strong[^>]*>Повний текст<\/strong><\/blockquote>/s)
  assert.doesNotMatch(portrait, /Короткий опис|news-album/)
  console.log('Event images, archive and venue OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
