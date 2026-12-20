import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TestimonialsGrid } from '@/app/(front)/components/TestimonialsGrid'
import { getHomepage } from '@/lib/homepage'
import { TESTIMONIALS_FALLBACK as examples } from '@/lib/testimonials-data'
import { client } from '@/sanity/lib/client'

async function check() {
  let data: unknown = null
  mock.method(client, 'fetch', async () => data)
  const first = { name: 'Автор А', quote: 'Цитата А', avatar: {} }
  const second = { name: 'Автор Б', quote: 'Цитата Б' }
  for (const [input, expected] of [
    [null, []],
    [{}, []],
    [{ testimonials: [] }, []],
    [{ testimonials: examples }, []],
    [{ testimonials: [null, { name: ' ', quote: 'Текст' }, { name: 'Автор', quote: ' ' }] }, []],
    [{ testimonials: [...examples, first] }, [first]],
    [{ testimonials: [second, first] }, [second, first]],
  ] as const) {
    data = input
    const { testimonials } = await getHomepage()
    assert.deepEqual(testimonials.map(({ quote }) => quote), expected.map(t => t.quote))
    const html = renderToStaticMarkup(<TestimonialsGrid title="Свідчення" testimonials={testimonials} />)
    if (!expected.length) assert.equal(html, '')
    assert.doesNotMatch(html, /<h6\b/)
    assert.equal(html.match(/class="testi-text"/g)?.length ?? 0, expected.length)
    for (const item of expected) assert.ok(html.includes(item.name) && html.includes(item.quote))
  }
  console.log('Homepage testimonials OK')
}

void check()
