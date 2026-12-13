import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Ministries } from '@/app/(front)/components/Ministries'
import { getHomepage } from '@/lib/homepage'
import { client } from '@/sanity/lib/client'

async function check() {
  let data: unknown
  mock.method(client, 'fetch', async () => data)
  const card = { title: 'Спільнота', description: 'Зустрічі', icon: 'fas fa-users' }
  const incomplete = [null, { ...card, title: ' ' }, { ...card, description: ' ' }]
  async function render(input: unknown) {
    data = input
    const { whatYouFind } = await getHomepage()
    return renderToStaticMarkup(<Ministries preTitle="Що ви знайдете" items={whatYouFind} />)
  }

  for (const whatYouFind of [undefined, null, [], incomplete]) {
    assert.equal(await render({ whatYouFind }), '')
  }
  assert.equal(await render(null), '')

  for (const image of [null, {}, { asset: null }]) {
    const html = await render({ whatYouFind: [{ ...card, image }] })
    assert.ok(html.includes(card.title) && html.includes(card.description))
    assert.doesNotMatch(html, /background-image|placeholder\.jpg|fa-users|h-48/)
  }

  const image = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-800x600-jpg' } }
  const html = await render({ whatYouFind: [{ ...card, title: 'Молитва', image }, ...incomplete, card] })
  assert.equal(html.match(/<h3/g)?.length, 2)
  assert.ok(html.includes('Молитва') && html.indexOf('Молитва') < html.indexOf(card.title))
  assert.equal(html.match(/background-image/g)?.length, 1)
  assert.match(html, /cdn\.sanity\.io/)
  assert.match(html, /fa-users/)
  console.log('Homepage whatYouFind OK')
}

void check()
