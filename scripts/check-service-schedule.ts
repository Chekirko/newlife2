import assert from 'node:assert/strict'
import {
  checkServiceEnd, isServiceTime, nextServiceIndex, scheduleSummary, serviceDay, serviceDays,
  servicePreview, serviceSchedule,
} from '../lib/service-schedule'

assert.equal(serviceDays.size, 7)
for (const friday of ["П'ятниця", 'П’ятниця', 'Пʼятниця']) {
  assert.equal(serviceDays.get(serviceDay(friday)), 'Friday')
}
for (const day of [null, '', ' ', 'Завтра', 'constructor']) {
  assert.equal(serviceDay(day), '')
}
for (const time of ['00:00', '09:05', '11:00', '19:00', '23:59']) {
  assert.ok(isServiceTime(time))
}
for (const time of [null, undefined, 1100, '', ' ', '9:5', '9:05', '24:00', '11:60', '11:00 ']) {
  assert.equal(isServiceTime(time), false)
}

assert.equal(servicePreview('Неділя', null, '13:00'), 'Неділя · Перевірте час початку')
assert.equal(servicePreview(null, '11:00', null), 'Оберіть день · 11:00')
assert.equal(servicePreview('Неділя', '11:00', null), 'Неділя · 11:00')
assert.equal(servicePreview('Неділя', '11:00', '13:00'), 'Неділя · 11:00–13:00')
for (const end of ['11:00', '10:00', '13:99', ' ']) {
  assert.notEqual(checkServiceEnd('11:00', end), true)
}
assert.notEqual(checkServiceEnd('22:00', null, true), true)
assert.equal(checkServiceEnd('22:00', '01:00', true), true)
assert.equal(servicePreview('Субота', '22:00', '01:00', true), 'Субота · 22:00–01:00 наступного дня')

const sunday = { day: 'Неділя', time: '11:00' }
const weekly = [sunday, { day: 'Вівторок', time: '19:00' }, { ...sunday, time: '12:00' }]
assert.equal(nextServiceIndex([], new Date()), -1)
assert.equal(nextServiceIndex(weekly, new Date('2026-12-27T09:00:59Z')), 0)
assert.equal(nextServiceIndex(weekly, new Date('2026-12-27T09:01:00Z')), 2)
assert.equal(nextServiceIndex(weekly, new Date('2026-12-27T10:01:00Z')), 1)
assert.equal(nextServiceIndex(weekly, new Date('2026-07-05T08:01:00Z')), 2)
assert.equal(nextServiceIndex(weekly, new Date('2026-07-05T21:00:00Z')), 1)
assert.equal(nextServiceIndex([sunday, sunday], new Date('2026-12-26T23:00:00Z')), 0)
for (const rows of [undefined, null, [], [null, {}, { day: 'Неділя', endTime: '13:00' },
  { day: 'Неділя', time: '11:60' }, { day: 'Завтра', time: '11:00' }]]) {
  const result = serviceSchedule(rows)
  assert.deepEqual(result, { services: [], openingHours: [] })
  assert.equal(scheduleSummary(result.services), 'Уточніть час богослужінь')
}
for (const endTime of [undefined, null, ' ', '10:00', '11:00', '13:99']) {
  const result = serviceSchedule([{ ...sunday, endTime }])
  assert.equal(scheduleSummary(result.services), 'Неділя 11:00')
  assert.deepEqual(result.openingHours, [])
}
const mixed = serviceSchedule([
  { day: 'П’ятниця', time: '19:00', endTime: '20:30', label: 'Молитва' },
  { day: 'Субота', time: '22:00', endTime: '01:00', endsNextDay: true },
  { day: 'Неділя', time: '24:00' },
  sunday,
])
assert.equal(scheduleSummary(mixed.services),
  "П'ятниця 19:00–20:30 — Молитва | Субота 22:00–01:00 наступного дня | Неділя 11:00")
assert.deepEqual(mixed.openingHours, [
  { dayOfWeek: 'Friday', opens: '19:00', closes: '20:30' },
  { dayOfWeek: 'Saturday', opens: '22:00', closes: '01:00' },
])
console.log('Weekly schedule checks passed')
