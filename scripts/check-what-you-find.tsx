import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CommunityLife } from '@/app/(front)/components/CommunityLife'
import { getHomepage } from '@/lib/homepage'
import { client } from '@/sanity/lib/client'
import { planBlocks } from './migrate-community-life'

Object.assign(globalThis, { React })

async function check() {
  let data: unknown
  mock.method(client, 'fetch', async () => data)
  async function render(input: unknown, previewWidth?: number) {
    data = input
    const { communityLife } = await getHomepage()
    return renderToStaticMarkup(<CommunityLife blocks={communityLife} previewWidth={previewWidth} />)
  }

  const cards = Array.from({ length: 6 }, (_, i) => ({
    _key: 'wyf-' + i, title: 'Тема ' + i, description: 'Опис ' + i,
  }))
  const plan = planBlocks([...cards].reverse())
  assert.deepEqual(plan.map(p => p.file), ['hero-church-3.jpg', 'news6.jpg', 'news1.jpg'])
  assert.throws(() => planBlocks(cards.slice(1)))
  assert.throws(() => planBlocks([...cards.slice(1), cards[1]]))
  assert.throws(() => planBlocks([{ ...cards[0], description: ' ' }, ...cards.slice(1)]))
  for (const input of [null, {}, { whatYouFind: cards }, { communityLife: null },
    { communityLife: [] }, { communityLife: [null, { title: ' ', description: 'Опис' }] }]) {
    assert.equal(await render(input), '')
  }

  const image = { asset: { _ref: 'image-0123456789abcdef0123456789abcdef01234567-1920x1080-jpg' } }
  const communityLife = plan.map(({ block }) => ({ ...block, image }))
  const html = await render({ communityLife })
  assert.equal(html.match(/<h2/g)?.length, 1)
  assert.equal(html.match(/<h3/g)?.length, 6)
  assert.equal(html.match(/<img /g)?.length, 3)
  assert.equal(html.match(/<picture>/g)?.length, 3)
  assert.match(html, /cdn\.sanity\.io/)
  assert.match(html, /max-width: 1099px/)
  assert.deepEqual(html.match(/Тема \d/g), [0, 1, 2, 5, 3, 4].map(i => cards[i].title))
  assert.deepEqual(html.match(/Опис \d/g), [0, 1, 2, 5, 3, 4].map(i => cards[i].description))
  for (const width of [390, 820, 1366]) {
    const preview = await render({ communityLife }, width)
    assert.doesNotMatch(preview, /<source/)
    assert.equal(preview.match(/<img /g)?.length, 3)
  }
  for (const missing of [null, {}, { asset: null }, { asset: { _ref: 'bad' } }]) {
    const partial = await render({ communityLife: [null, { ...communityLife[0], title: ' ', image: missing }] })
    assert.match(partial, /Тема 1/)
    assert.doesNotMatch(partial, /<picture|<img|Опис 0/)
  }
  assert.match(await render({ communityLife: [{ ...cards[0], title: '<script>' }] }), /&lt;script&gt;/)
  console.log('Community life blocks, migration and previews OK')
}

void check()
