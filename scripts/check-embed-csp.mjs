// Run after pnpm run build. Inspect the built policy and HTML without contacting providers.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { headers } = JSON.parse(readFileSync('.next/routes-manifest.json', 'utf8'))
function policies(path) {
  return headers
    .filter(rule => new RegExp(rule.regex).test(path))
    .flatMap(rule => rule.headers)
    .filter(header => header.key.toLowerCase().startsWith('content-security-policy'))
}

for (const path of ['/studio', '/studio/structure']) assert.deepEqual(policies(path), [], path)

for (const path of ['/', '/media', '/contact', '/history']) {
  const rules = policies(path)
  assert.deepEqual(rules.map(rule => rule.key), ['Content-Security-Policy-Report-Only'], path)
  const frames = rules[0].value.match(/(?:^|;\s*)frame-src ([^;]+)/)?.[1].split(/\s+/)
  assert.ok(frames?.includes('https://www.youtube-nocookie.com'), path)
  if (path === '/' || path === '/media') continue

  const html = readFileSync('.next/server/app' + path + '.html', 'utf8')
  const frame = html.match(/<iframe\b[^>]*>/)?.[0]
  assert.ok(frame, path)
  const src = new URL(frame.match(/\bsrc="([^"]+)"/)[1])
  const source = path === '/history' ? 'https://player.vimeo.com/video/' : 'https://maps.google.com'
  assert.equal(src.origin, new URL(source).origin)
  assert.ok(src.pathname.startsWith(new URL(source).pathname))
  assert.ok(frames.includes(source), path + ' missing frame-src ' + source)
  assert.ok(frame.match(/\btitle="([^"]+)"/)?.[1].trim(), path + ' missing iframe title')
}
console.log('Embed sources, iframe titles and Studio CSP exception OK')
