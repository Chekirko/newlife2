// Run after pnpm run build to check the rendered pages, including the contact form.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

for (const page of ['history', 'contact']) {
  const html = readFileSync('.next/server/app/' + page + '.html', 'utf8')
  const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1]
  assert.ok(main, page)
  if (page === 'contact') {
    const target = main.indexOf('id="map"')
    const address = main.indexOf('>Адреса</h3>')
    const phone = main.indexOf('href="tel:')
    const map = main.indexOf('<iframe')
    assert.ok(target >= 0 && target < address && address < phone && phone < map,
      'The mobile #map link must lead to the address and phone before the iframe')
    assert.match(main, /Завітайте до нас/)
    assert.match(main, /Прокласти маршрут/)
    assert.match(main, /Молитовна підтримка.*Загальні питання.*<form/s)
    assert.equal(html.match(/href="\/contact#map"/g)?.length, 2)
  }
  const headings = [...main.matchAll(/<h([1-6])\b[^>]*>(.*?)<\/h\1>/gs)]
  const levels = headings.map(([, level]) => Number(level))
  assert.deepEqual(levels.slice(0, 2), [1, 2], page)
  assert.ok(headings.every(([, , title]) => title.trim()), page)
  assert.equal(levels.at(-1), 2, page)
  const cards = levels.slice(2, -1)
  assert.ok(cards.length && cards.every(level => level === 3), page)
  const footer = html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1]
  assert.ok(footer, page)
  assert.deepEqual(footer.match(/<h[1-6]\b/g), ['<h2', '<h2', '<h2'], page)
  console.log(page, levels.join(' → '))
}
