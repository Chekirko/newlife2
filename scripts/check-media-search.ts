import assert from 'node:assert/strict'
import { getMediaSearchText, toMatchQuery } from '../lib/media'

assert.equal(getMediaSearchText(undefined), '')
assert.equal(getMediaSearchText('Дух'), 'Дух')
assert.equal(getMediaSearchText(['', 'faith']), '')
assert.equal(getMediaSearchText(['love', 'faith']), 'love')
assert.equal(toMatchQuery(getMediaSearchText(['Дух Святий', 'faith'])), 'Дух* Святий*')

console.log('Media search parameters OK')
