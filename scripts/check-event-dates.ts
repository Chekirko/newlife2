import assert from 'node:assert/strict'
import { formatDate, formatEventDate, formatEventDay, startOfKyivDay } from '../lib/utils'

assert.equal(formatDate('2026-12-12T22:30:00Z'), '13 грудня 2026')
assert.equal(formatDate('2026-07-10T21:30:00Z'), '11 липня 2026')
assert.equal(formatDate('2026-07-10'), '10 липня 2026')

assert.equal(formatEventDate('2026-10-11T08:00:00Z'), '11 жовтня 2026, 11:00')
assert.equal(formatEventDate('2026-12-12T22:30:00Z'), '13 грудня 2026, 00:30')
assert.equal(formatEventDay('2026-12-12T22:30:00Z'), '13 грудня 2026')
assert.equal(formatEventDate('2026-07-11T00:00:00+03:00'), '11 липня 2026, 00:00')

for (const [instant, midnight] of [
  ['2026-12-12T21:59:59.999Z', '2026-12-11T22:00:00.000Z'],
  ['2026-12-12T22:00:00Z', '2026-12-12T22:00:00.000Z'],
  ['2026-07-10T21:00:00Z', '2026-07-10T21:00:00.000Z'],
  // The offset at Kyiv midnight differs from the one at noon on transition days.
  ['2026-03-29T12:00:00Z', '2026-03-28T22:00:00.000Z'],
  ['2026-10-25T12:00:00Z', '2026-10-24T21:00:00.000Z'],
]) {
  assert.equal(startOfKyivDay(new Date(instant)), midnight, instant)
}

console.log('Kyiv event dates and midnight OK')
