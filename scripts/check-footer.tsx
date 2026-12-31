import assert from 'node:assert/strict'
import { mock } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ChurchFooter from '@/components/ChurchFooter'
import { paragraph } from '@/lib/accent-text'
import { getSiteSettings } from '@/lib/site-settings'
import { client } from '@/sanity/lib/client'

Object.assign(globalThis, { React })

async function check() {
  let data: unknown = null
  mock.method(client, 'fetch', async () => data)
  const render = async () => renderToStaticMarkup(<ChurchFooter settings={await getSiteSettings()} />)
  const empty = await render()
  assert.match(empty, /Люди, які знаходять <em>Щастя<\/em> і дарують Його іншим/)
  assert.match(empty, /href="\/ministries">Усі служіння/)
  assert.doesNotMatch(empty, /href="\/ministries\/|Богослужіння/)
  assert.deepEqual(empty.match(/href="\/contact[^"]*"/g), ['href="/contact#map"'])

  const ministry = (slug: string) => ({ _id: slug, slug, title: slug })
  data = {
    footerHeading: [paragraph('title', 'Наше ', 'гасло')],
    footerMinistries: [ministry('youth'), null, ministry(''), { slug: 'untitled' }, ministry('children')],
    services: [{ day: 'Неділя', time: '11:00' }, { day: 'Субота', time: '25:00' }],
  }
  const edited = await render()
  assert.match(edited, /Наше <em>гасло<\/em>/)
  assert.deepEqual(edited.match(/href="\/ministries\/[^"]*"/g), [
    'href="/ministries/youth"', 'href="/ministries/children"',
  ])
  assert.match(edited, /<time dateTime="11:00">11:00<\/time>/i)
  assert.doesNotMatch(edited, /25:00|→/)

  data = { footerMinistries: ['one', 'two', 'three', 'four', 'five', 'six'].map(ministry) }
  const full = await render()
  assert.equal(full.match(/href="\/ministries\//g)?.length, 5)
  assert.doesNotMatch(full, /ministries\/six/)
  console.log('Footer selection, weak references, heading, contacts and schedule OK')
}

check().catch(error => { console.error(error); process.exitCode = 1 })
