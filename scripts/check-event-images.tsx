import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '@/app/(front)/page'
import { EventsSlider, type EventsSliderProps } from '@/app/(front)/components/EventsSlider'
import { EVENTS_QUERY } from '@/app/(front)/queries'
import EventsPage from '@/app/(front)/events/page'
import EventDetailPage, { generateMetadata } from '@/app/(front)/events/[slug]/page'
import {
  EVENT_BY_SLUG_QUERY, EVENTS_SUMMARY_QUERY, EVENTS_PAGINATED_QUERY,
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
  mock.method(client, 'fetch', async (query: string) => {
    if (query === EVENT_BY_SLUG_QUERY) return event
    if (query === EVENTS_SUMMARY_QUERY) return {
      total: 1, current: Number(event.current), featuredId: event.current ? event._id : null,
    }
    if (query === EVENTS_PAGINATED_QUERY) return [event]
    if (query === EVENTS_QUERY) return count === 1 ? [event] : [event, { ...event, _id: '2' }]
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
    assert.match(detail, /Запрошуємо/)
    assert.doesNotMatch(list, /placeholder\.jpg/)
    assert.match(list, /href="\/events\/meeting"/)
    assert.doesNotMatch(list, /<aside/)
    assert.match(list, /Найближча подія/)
    assert.ok(list.includes(CHURCH.name))
    assert.equal(list.includes('w%3D900'), image === photo)
    assert.equal(list.includes('aria-haspopup="dialog"'), image === photo)
    assert.match(list, /<span>Детальніше<\/span> <span aria-hidden="true">→<\/span>/)
    assert.match(list, /<span>Написати нам<\/span> <span aria-hidden="true">→<\/span>/)
    for (count of [1, 2]) {
      const home = await HomePage()
      const slider = React.Children.toArray(home.props.children).find(
        (child) => React.isValidElement<EventsSliderProps>(child) && child.type === EventsSlider,
      )
      assert.ok(slider)
      const html = renderToStaticMarkup(slider)
      assert.match(html, /Зустріч/)
      assert.doesNotMatch(html, /placeholder\.jpg/)
      assert.equal(html.includes('0123456789abcdef'), image === photo)
    }
  }
  const detail = async () => renderToStaticMarkup(await EventDetailPage({ params: Promise.resolve({ slug: event.slug }) }))
  for (const location of [null, ' ', 'Інша зала']) {
    event.location = location
    const html = await detail()
    assert.doesNotMatch(html, /"@type":"Event"/)
    assert.ok(!html.includes(CHURCH.address.street))
    if (location?.trim()) assert.ok(html.includes(location))
  }
  event.location = CHURCH.address.full
  event.type = 'оголошення'
  assert.doesNotMatch(await detail(), /"@type":"Event"/)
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
  console.log('Event images, archive and venue OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
