import assert from 'node:assert/strict'
import { mock } from 'node:test'
import sitemap from '@/app/sitemap'
import { SITE_URL } from '@/lib/site'
import { client } from '@/sanity/lib/client'

async function check() {
  const updatedAt = '2026-12-01T10:00:00Z'
  mock.method(client, 'fetch', async () => ({
    news: [{ slug: 'article', _updatedAt: updatedAt }],
    events: [{ slug: 'meeting', _updatedAt: null }],
    ministries: [],
    team: [],
  }))

  const entries = await sitemap()
  const dates = new Map(entries.map(entry => [entry.url, entry.lastModified]))
  assert.equal(dates.size, entries.length)
  assert.ok(dates.has(SITE_URL))
  assert.ok(dates.has(`${SITE_URL}/events/meeting`))
  assert.ok(!dates.has(`${SITE_URL}/privacy`))
  assert.deepEqual(dates.get(`${SITE_URL}/news/article`), new Date(updatedAt))
  for (const [url, date] of dates) {
    if (url !== `${SITE_URL}/news/article`) assert.equal(date, undefined, url)
  }
  console.log('Sitemap modification dates OK')
}

check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
