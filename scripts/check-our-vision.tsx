import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { OurVision } from '@/app/(front)/components/OurVision'
import { paragraph } from '@/lib/accent-text'
import { getHomepage } from '@/lib/homepage'
import { initialVision, type Vision } from '@/lib/our-vision'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })

function render(vision: Vision, previewWidth?: number) {
  return renderToStaticMarkup(<OurVision vision={vision} previewWidth={previewWidth} />)
}

async function check() {
  let data: unknown = {}
  mock.method(client, 'fetch', async () => data)
  const home = await getHomepage()
  const html = render(home.ourVision)
  assert.match(html, /class="section-label">Хто ми</)
  assert.match(html, /знаходять <em>Щастя<\/em> і дарують/)
  assert.match(html, /Наша місія —/)
  assert.match(html, /href="\/about"/)
  assert.equal(html.match(/<img /g)?.length, 2)
  assert.equal(html.match(/<source /g)?.length, 2)
  assert.match(html, /rect=/)
  assert.match(html, /alt="Фасад церкви/)
  for (const width of [390, 820, 1366]) {
    const preview = render(initialVision, width)
    assert.doesNotMatch(preview, /<source/)
    assert.equal(preview.match(/<img /g)?.length, 2)
    assert.match(preview, /target="_blank"/)
  }

  const intro = [paragraph('intro', 'Новий ', 'текст', ' <script>')]
  data = { ourVision: { intro, mission: [paragraph('mission', '', 'Разом')], linkPath: '/contact#map', linkText: 'Карта' } }
  const edited = render((await getHomepage()).ourVision)
  assert.match(edited, /Новий <em>текст<\/em> &lt;script&gt;/)
  assert.match(edited, /<em>Разом<\/em>/)
  assert.match(edited, /href="\/contact#map"/)
  assert.doesNotMatch(edited, /<img|<h2|Наша місія|Щастя|<script>/)
  assert.match(edited, /no-photos/)
  for (const linkPath of ['', 'javascript:alert(1)', '//host', '/\\host', '/\t/host']) {
    assert.doesNotMatch(render({ intro, linkPath, linkText: 'Карта' }), /<a /)
  }
  for (const mainPhoto of [null, undefined, { ...initialVision.mainPhoto, asset: undefined }]) {
    const single = render({ ...initialVision, mainPhoto })
    assert.equal(single.match(/<img /g)?.length, 1)
    assert.match(single, /alt="Фасад церкви/)
  }
  data = { ourVision: {} }
  assert.equal(render((await getHomepage()).ourVision), '')
  assert.equal(render({ ...initialVision, visible: false }), '')
  assert.equal(render({ intro: [paragraph('intro', ' ')] }), '')
  console.log('Home vision, highlights, links and photo layouts OK')
}

void check()
