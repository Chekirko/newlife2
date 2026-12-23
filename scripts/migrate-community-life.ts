import { createClient } from 'next-sanity'
import { createReadStream } from 'node:fs'
import assert from 'node:assert/strict'

const pairs = [
  ['wyf-0', 'wyf-1', 'hero-church-3.jpg'],
  ['wyf-2', 'wyf-5', 'news6.jpg'],
  ['wyf-3', 'wyf-4', 'news1.jpg'],
] as const

type Card = { _key: string; title: string; description: string }

// Identify the approved six topics by stable keys, never by their current order.
export function planBlocks(cards: Card[]) {
  assert.equal(cards?.length, 6, 'Expected the six original homepage cards')
  function read(key: string) {
    const card = cards.find(item => item._key === key)
    assert.ok(card?.title?.trim() && card.description?.trim(), 'Incomplete or missing card ' + key)
    return card
  }
  return pairs.map(([a, b, file]) => {
    const first = read(a)
    const second = read(b)
    return {
      file,
      block: {
        _type: 'communityBlock', _key: 'pair-' + a,
        title: first.title, description: first.description,
        secondTitle: second.title, secondDescription: second.description,
      },
    }
  })
}

async function migrate() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!projectId || !dataset || !token) throw new Error('Missing Sanity configuration')
  const client = createClient({ projectId, dataset, token, apiVersion: '2025-02-19', useCdn: false, perspective: 'raw' })
  async function read() {
    const [page, draft] = await client.getDocuments(['homepage', 'drafts.homepage'])
    if (draft) throw new Error('Resolve the homepage draft before migration')
    if (!page || page._type !== 'homepage') throw new Error('Expected published homepage')
    return page
  }
  const page = await read()
  const [mode, revision] = process.argv.slice(2)
  console.log(projectId, dataset, page._rev)
  if (page.communityLife && !page.whatYouFind) {
    console.log('Already migrated. No changes.')
    return
  }
  const plan = planBlocks(page.whatYouFind)
  console.table(plan.map(({ file, block }) => ({ file, first: block.title, second: block.secondTitle })))
  if (!mode) {
    console.log(page.communityLife ? 'Keep old cards until deployment. Then --cleanup <revision>' : 'Dry run. To add blocks use --write <revision>')
    return
  }
  assert.equal(revision, page._rev, 'Check the current revision first')
  const patch = client.patch('homepage').ifRevisionId(revision)
  if (mode === '--cleanup') {
    // Only retire cards after the new frontend is live and every original text is accounted for.
    assert.equal(page.communityLife?.length, 3)
    for (const { block } of plan) {
      const current = page.communityLife.find((item: { _key: string }) => item._key === block._key)
      assert.ok(current?.image?.asset?._ref, 'Missing photo')
      for (const [key, value] of Object.entries(block)) assert.equal(current[key], value)
    }
    await patch.unset(['whatYouFind']).commit()
  } else {
    assert.equal(mode, '--write')
    if (page.communityLife !== undefined) throw new Error('Refusing to overwrite existing blocks')
    const communityLife = []
    for (const { file, block } of plan) {
      const asset = await client.assets.upload('image', createReadStream('public/images/' + file), { filename: file })
      communityLife.push({
        ...block, image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
      })
    }
    assert.equal((await read())._rev, revision)
    await patch.setIfMissing({ communityLife }).commit()
  }
  const result = await read()
  assert.equal(result.communityLife?.length, 3)
  assert.deepEqual(result.whatYouFind, mode === '--cleanup' ? undefined : page.whatYouFind)
  console.log('Verified', result._rev)
}

if (process.argv[1]?.endsWith('migrate-community-life.ts')) {
  migrate().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
