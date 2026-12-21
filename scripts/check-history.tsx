import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Chronicle } from '@/app/(front)/history/Chronicle'
import { getHistory } from '@/app/(front)/history/history'
import { Panorama } from '@/app/(front)/history/Panorama'
import { initialHistory, isHistoryYear, TODAY } from '@/lib/history-data'
import { client } from '@/sanity/lib/client'
import { historyPageType } from '@/sanity/schemaTypes/historyPage'

Object.assign(globalThis, { React })

async function check() {
  let data: { events: unknown[] } | null = null
  mock.method(client, 'fetch', async () => data)
  const fallback = await getHistory()
  assert.deepEqual(fallback.map(event => event.year), [TODAY, '2005', '1998', '1992'])
  assert.equal(fallback[0].photos.length, 3)
  assert.ok(fallback.slice(1).every(event => !event.photos.length))
  assert.deepEqual(historyPageType.initialValue, {
    events: initialHistory.map(({ year, title, description }) => ({
      _type: 'historyEntry', year, title, description,
    })),
  })
  assert.ok(!isHistoryYear('199') && !isHistoryYear('2005 р.') && isHistoryYear('1998'))

  const photo = {
    _key: 'landscape', caption: 'Дім', asset: { _ref: 'image-abc123-640x480-jpg' },
    dimensions: { width: 640, height: 480 },
  }
  const entry = { ...initialHistory[1], _key: 'house', title: 'Нова назва', description: 'Рядок 1\nРядок 2' }
  data = { events: [
    entry, null, { ...entry, year: 'невідомо' }, { ...entry, title: ' ' },
    { ...entry, _key: 'same-year', photos: [null, { ...photo, dimensions: null }] },
    { ...entry, _key: 'later', year: ' 2020 ' },
    { ...entry, _key: 'current', year: TODAY, photos: [
      { ...photo, asset: null }, { ...photo, asset: { _ref: 'broken' } },
      { ...photo, _key: 'portrait', alt: 'Люди', caption: null }, photo,
    ] },
  ] }
  const entries = await getHistory()
  assert.deepEqual(entries.map(event => event._key), ['current', 'later', 'house', 'same-year'])
  assert.equal(entries[1].year, '2020')
  assert.equal(entries[3].photos.length, 0)
  assert.deepEqual(entries[0].photos.map(item => item.alt), ['Люди', 'Дім'])
  assert.match(entries[0].photos[0].fullUrl, /q=100/)
  const html = renderToStaticMarkup(<><Chronicle events={entries} /><Panorama /></>)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length, 'Accordion IDs must not shadow the panorama')
  assert.equal(html.match(/class="vine"/g)?.length, entries.length)
  assert.equal(html.match(/aria-expanded="true"/g)?.length, 1)
  assert.equal(html.match(/aria-pressed=/g)?.length, 2)
  assert.ok(html.includes('Нова назва') && html.includes(entry.description))
  assert.ok(html.includes('viewBox="0 0 1200 220"'))

  data.events = [{ ...entry, photos: Array.from({ length: 12 }, (_, i) => ({ ...photo, _key: String(i) })) }]
  assert.equal((await getHistory())[0].photos.length, 10)
  data.events = [entry]
  assert.match(renderToStaticMarkup(<Chronicle events={await getHistory()} />), /#history-facade/)
  data.events = []
  assert.deepEqual(await getHistory(), [])
  console.log('History CMS events, branch and photos OK')
}

void check()
