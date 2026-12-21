import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Beliefs } from '@/app/(front)/about/Beliefs'
import { getAboutPage } from '@/lib/about'
import { ABOUT_FALLBACK } from '@/lib/about-data'
import { getBeliefSymbol } from '@/lib/belief-symbols'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })

async function check() {
  const defaults = ABOUT_FALLBACK.beliefs.items
  const legacy = defaults.map(({ _key, title, text }) => ({ _key, title, text })).reverse()
  const data = { beliefs: [] as unknown[] }
  mock.method(client, 'fetch', async () => data)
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
  console.log('About beliefs and symbols OK')
}

void check()
