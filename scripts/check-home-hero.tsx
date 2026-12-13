import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { HomeHero } from '@/app/(front)/components/HomeHero'
import { getHomepage } from '@/lib/homepage'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })

async function check() {
  let data: unknown = null
  mock.method(client, 'fetch', async () => data)
  async function render() {
    const { hero } = await getHomepage()
    const html = renderToStaticMarkup(<HomeHero hero={hero} />)
    assert.equal(html.match(/<h1\b/g)?.length, 1)
    assert.equal(html.match(/<a /g)?.length, 2)
    assert.match(html, /href="\/contact#map"/)
    assert.match(html, /href="\/about"/)
    assert.doesNotMatch(html, /<button|Запланувати візит/)
    return html
  }

  const fallback = await render()
  assert.match(fallback, /Знайди надію, знайди дім/)
  assert.match(fallback, /Як нас знайти/)
  assert.doesNotMatch(fallback, /<img/)
  data = { hero: { title: ' ', image: { asset: { _ref: 'broken' } } } }
  assert.doesNotMatch(await render(), /<img/)

  const image = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-5712x3213-jpg' } }
  data = { hero: { title: 'Новий заголовок', buttonText: 'Карта', image } }
  const html = await render()
  assert.match(html, />Новий заголовок<\/h1>/)
  assert.match(html, />Карта<\/a>/)
  assert.equal(html.match(/<img /g)?.length, 1)
  assert.match(html, /<source media="\(max-width: 767px\)"/)
  assert.match(html, /q=90/)
  assert.match(html, /3840w/)
  console.log('Static home hero OK')
}

void check()
