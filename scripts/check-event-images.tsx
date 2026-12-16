import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import HomePage from '@/app/(front)/page'
import { EventsSlider, type EventsSliderProps } from '@/app/(front)/components/EventsSlider'
import { EVENTS_QUERY } from '@/app/(front)/queries'
import EventsPage from '@/app/(front)/events/page'
import EventDetailPage from '@/app/(front)/events/[slug]/page'
import {
  EVENT_BY_SLUG_QUERY, EVENTS_COUNT_QUERY, EVENTS_PAGINATED_QUERY, EVENTS_RECENT_QUERY,
} from '@/app/(front)/events/queries'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })
Object.assign(process.env, { NODE_ENV: 'test' })

async function check() {
  const photo = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const event = {
    _id: '1', slug: 'meeting', title: 'Зустріч', type: 'подія',
    startDate: '2026-12-20T09:00:00Z', description: 'Запрошуємо', image: null as unknown,
  }
  let count = 1
  mock.method(client, 'fetch', async (query: string) => {
    if (query === EVENT_BY_SLUG_QUERY) return event
    if (query === EVENTS_COUNT_QUERY) return 1
    if (query === EVENTS_PAGINATED_QUERY || query === EVENTS_RECENT_QUERY) return [event]
    if (query === EVENTS_QUERY) return count === 1 ? [event] : [event, { ...event, _id: '2' }]
    return []
  })
  for (const image of [null, {}, { asset: { _ref: 'broken' } }, photo]) {
    event.image = image
    const list = renderToStaticMarkup(await EventsPage({ searchParams: Promise.resolve({}) }))
    assert.deepEqual(list.match(/<h[1-6]\b/g), ['<h1', '<h2', '<h2', '<h2'])
    const detail = renderToStaticMarkup(await EventDetailPage({ params: Promise.resolve({ slug: event.slug }) }))
    const trail = detail.match(/<nav aria-label="Хлібні крихти">(.*?)<\/nav>/)?.[1]
    assert.ok(trail)
    assert.deepEqual(trail.match(/href="[^"]+"/g), ['href="/"', 'href="/events"'])
    assert.match(trail, /aria-current="page"[^>]*>Зустріч</)
    const data = JSON.parse(detail.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1] ?? '')
    assert.equal('image' in data, image === photo)
    assert.equal(detail.includes('q=100'), image === photo)
    assert.match(detail, /Запрошуємо/)
    assert.doesNotMatch(list, /placeholder\.jpg/)
    assert.match(list, /href="\/events\/meeting"/)
    for (const width of [140, 900]) {
      assert.equal(list.includes(`w%3D${width}`), image === photo, `Image width ${width}`)
    }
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
  console.log('Event images OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
