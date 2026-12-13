import { createClient } from 'next-sanity'
import { loadEnvConfig } from '@next/env'
import { HOME_HERO } from '../lib/home-hero'

loadEnvConfig(process.cwd())

async function runSeed() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!projectId || !dataset || !token) throw new Error('Missing Sanity configuration')

  const client = createClient({ projectId, dataset, token, apiVersion: '2025-02-19', useCdn: false })
  const [page, draft] = await client.getDocuments(['homepage', 'drafts.homepage'])
  if (draft) throw new Error('Resolve the homepage draft before seeding')
  if (!page || page._type !== 'homepage') throw new Error('Expected a published homepage')
  if (page.hero) {
    console.log('Hero already exists. No changes.')
    return
  }

  // Copy the chosen photo only once. Subsequent edits are made in Studio.
  const image = page.heroSlides?.[2]?.image
  const ref = image?.asset?._ref
  if (!ref || !(await client.getDocument(ref))) throw new Error('Missing third slide asset')
  const hero = { ...HOME_HERO, image }
  if (!process.argv.includes('--write')) {
    console.log('Dry run', projectId, dataset, page._rev, hero)
    return
  }

  const revision = process.argv[process.argv.indexOf('--write') + 1]
  if (revision !== page._rev) throw new Error('Run a dry run first, then pass --write <revision>')
  await client.patch('homepage').ifRevisionId(revision).setIfMissing({ hero }).commit()
  console.log('Homepage hero initialized')
}

runSeed().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
