// Run after pnpm run build to check Next.js metadata inheritance in the final HTML.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

for (const page of ['index', 'contact', 'ministries', 'about']) {
  const html = readFileSync('.next/server/app/' + page + '.html', 'utf8')
  function meta(key) {
    const tag = new RegExp('<meta (?:name|property)="' + key + '" content="([^"]+)"', 'g')
    const values = [...html.matchAll(tag)].map(match => match[1])
    assert.equal(values.length, 1, page + ' ' + key)
    return values[0]
  }

  const title = page === 'about' ? 'Про нас — Церква «Нове Життя»' : html.match(/<title>(.+?)<\/title>/)?.[1]
  const description = page === 'about' ? 'Хто ми, наша історія, цінності та у що ми віримо.' : meta('description')
  if (page === 'ministries') assert.ok(html.includes('>' + description + '<'))
  assert.equal(meta('og:title'), title, page)
  assert.equal(meta('og:description'), description, page)
  assert.equal(meta('og:url'), html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], page)
  assert.equal(meta('twitter:title'), title, page)
  assert.equal(meta('twitter:description'), description, page)
  assert.equal(meta('twitter:card'), 'summary_large_image', page)
  assert.equal(meta('twitter:image'), meta('og:image'), page)
  console.log(page, 'social metadata OK')
}
