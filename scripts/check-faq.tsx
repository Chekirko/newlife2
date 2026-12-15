import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FAQSplit } from '@/app/(front)/components/FAQSplit'
import { getHomepage } from '@/lib/homepage'
import { client } from '@/sanity/lib/client'

async function check() {
  let data: unknown
  mock.method(client, 'fetch', async () => data)
  const first = { question: 'Коли?', answer: 'Щотижня' }
  const second = { question: 'Де?', answer: 'У залі' }
  const incomplete = [null, { ...first, question: ' ' }, { ...second, answer: ' ' }]

  for (const [input, expected] of [
    [null, []],
    [{}, []],
    [{ faq: null }, []],
    [{ faq: [] }, []],
    [{ faq: incomplete }, []],
    [{ faq: [first] }, [first]],
    [{ faq: [second, ...incomplete, first] }, [second, first]],
  ] as const) {
    data = input
    const { faq } = await getHomepage()
    assert.equal(faq.length, expected.length)
    const html = renderToStaticMarkup(
      <FAQSplit title="Часті запитання" items={faq} contactTitle="Залишились питання?" />
    )
    if (!expected.length) {
      assert.equal(html, '')
      continue
    }
    assert.match(html, /<h3\b[^>]*>Залишились питання\?<\/h3>/)
    const details = html.match(/<details\b[^>]*>/g) ?? []
    assert.equal(details.length, expected.length)
    assert.match(details[0], / open=/)
    const script = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)
    assert.ok(script)
    const schema = JSON.parse(script[1])
    assert.equal(schema['@type'], 'FAQPage')
    assert.deepEqual(schema.mainEntity, expected.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })))
    const visible = html.replace(script[0], '')
    for (const item of expected) assert.ok(visible.includes(item.question) && visible.includes(item.answer))
  }
  console.log('Homepage FAQ and JSON-LD OK')
}

void check()
