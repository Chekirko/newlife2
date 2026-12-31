import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AboutGuide } from '@/app/(front)/about/AboutGuide'
import { CHURCH } from '@/lib/church'
import { Beliefs } from '@/app/(front)/about/Beliefs'
import { getAboutPage } from '@/lib/about'
import { ABOUT_FALLBACK } from '@/lib/about-data'
import { getBeliefSymbol } from '@/lib/belief-symbols'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })

async function check() {
  const defaults = ABOUT_FALLBACK.beliefs.items
  const legacy = defaults.map(({ _key, title, text }) => ({ _key, title, text })).reverse()
  const data = {
    beliefs: [] as unknown[],
    stats: [] as unknown[],
    expectCtaPath: '//example.com',
    leadershipCtaPath: '/team#people',
    ctaDay: 'Вівторок',
  }
  let ministryCount = 0
  mock.method(client, 'fetch', async () => ({ page: data, ministryCount }))
  assert.deepEqual((await getAboutPage()).beliefs.items, defaults)

  legacy[0].title = 'Оновлений заголовок'
  data.beliefs = [...legacy, null, { _key: 'empty', title: ' ', text: ' ' },
    { _key: 'new', title: 'Новий пункт', text: 'Текст' }]
  const { beliefs } = await getAboutPage()
  assert.deepEqual(beliefs.items.map(item => item.iconKey), [
    ...defaults.map(item => item.iconKey).reverse(), 'branch',
  ])
  const html = renderToStaticMarkup(<Beliefs beliefs={beliefs} />)
  assert.equal(html.match(/<li /g)?.length, 11)
  assert.equal(html.match(/<svg aria-hidden="true"/g)?.length, 12) // Facade + eleven symbols
  assert.ok(html.indexOf('Оновлений заголовок') < html.indexOf('Новий пункт'))
  assert.match(html, /href="https:\/\/www.chve.org.ua\/doctrine\/"/)
  assert.doesNotMatch(html, /shadow-card|border-t-primary/)

  data.beliefs = [{ ...legacy[0], iconKey: 'book' }]
  const changed = (await getAboutPage()).beliefs
  assert.equal(changed.items.length, 1)
  assert.ok(renderToStaticMarkup(<Beliefs beliefs={changed} />).includes(getBeliefSymbol('', 'book').path))
  assert.equal(getBeliefSymbol('unknown', 'unknown').value, 'branch')
  assert.equal((await getAboutPage()).stats.items[2].value, '0')
  data.stats = [
    { fromCatalog: true, value: '6', label: 'Напрями' },
    { value: '82+', label: 'Волонтери' },
    { value: ' ', label: 'Порожньо' },
  ]
  ministryCount = 17
  const about = await getAboutPage()
  assert.deepEqual(about.stats.items, [
    { value: '17', label: 'Напрями' },
    { value: '82+', label: 'Волонтери' },
  ])
  const guide = renderToStaticMarkup(<AboutGuide about={about} settings={{
    address: CHURCH.address, services: [],
  }} />)
  assert.match(guide, /href="\/contact#map"/)
  assert.match(guide, /href="\/team#people"/)
  assert.doesNotMatch(guide, /<time|<img|<button/)
  assert.equal(guide.match(/<li>/g)?.length, 5)
  ministryCount = 0
  const updated = await getAboutPage()
  assert.equal(updated.stats.items[0].value, '0')
  const withTime = renderToStaticMarkup(<AboutGuide about={updated} settings={{
    address: CHURCH.address,
    services: [{ day: 'Вівторок', time: '19:00', endTime: '', endsNextDay: false, label: '' }],
  }} />)
  assert.match(withTime, /Вівторок о <time dateTime="19:00">19:00/)
  console.log('About beliefs, guide and catalog count OK')
}

void check()
