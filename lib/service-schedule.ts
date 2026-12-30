import { EVENT_TIME_ZONE } from './utils'

export const serviceDays = new Map([
  ['Понеділок', 'Monday'],
  ['Вівторок', 'Tuesday'],
  ['Середа', 'Wednesday'],
  ['Четвер', 'Thursday'],
  ["П'ятниця", 'Friday'],
  ['Субота', 'Saturday'],
  ['Неділя', 'Sunday'],
])

export function serviceDay(value: unknown) {
  if (typeof value !== 'string') return ''
  const day = value.trim().replace(/[’ʼ]/g, "'")
  return serviceDays.has(day) ? day : ''
}

export function isServiceTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function checkServiceEnd(time: unknown, endTime: unknown, nextDay = false) {
  if (endTime == null || endTime === '') {
    return nextDay ? 'Вкажіть час завершення або зніміть позначку про наступний день' : true
  }
  if (!isServiceTime(endTime)) return 'Вкажіть час завершення у форматі ГГ:ХХ, наприклад 13:00'
  if (!isServiceTime(time)) return 'Спочатку вкажіть час початку'
  if (endTime === time) return 'Час початку й завершення збігається'
  if (endTime < time && !nextDay) return 'Перевірте час або позначте завершення наступного дня'
  return true
}

export function servicePreview(day: unknown, time: unknown, endTime: unknown, nextDay = false) {
  const weekday = serviceDay(day) || 'Оберіть день'
  if (!isServiceTime(time)) return `${weekday} · Перевірте час початку`
  if (checkServiceEnd(time, endTime, nextDay) !== true) {
    return `${weekday} · ${time} · Перевірте час завершення`
  }
  if (!endTime) return `${weekday} · ${time}`
  return `${weekday} · ${time}–${endTime}${nextDay ? ' наступного дня' : ''}`
}

type ServiceRow = {
  label?: string | null
  day?: string | null
  time?: string | null
  endTime?: string | null
  endsNextDay?: boolean | null
}

export function serviceSchedule(rows?: (ServiceRow | null)[] | null) {
  const services = (rows ?? []).flatMap((row) => {
    const day = serviceDay(row?.day)
    if (!day || !row || !isServiceTime(row.time)) return []
    const nextDay = row.endsNextDay === true
    const endTime = checkServiceEnd(row.time, row.endTime, nextDay) === true
      ? row.endTime || ''
      : ''
    return [{
      label: row.label?.trim() || '',
      day,
      time: row.time,
      endTime,
      endsNextDay: Boolean(endTime && nextDay),
    }]
  })

  const openingHours = services.flatMap(({ day, time, endTime, endsNextDay }) => {
    const dayOfWeek = serviceDays.get(day)
    if (!dayOfWeek || !endTime || (endsNextDay && endTime >= time)) return []
    return [{ dayOfWeek, opens: time, closes: endTime }]
  })
  return { services, openingHours }
}

const kyivClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: EVENT_TIME_ZONE, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

/** Compare weekly wall times in Kyiv, keeping the current start minute inclusive. */
export function nextServiceIndex(services: { day: string; time: string }[], now: Date) {
  const parts = kyivClock.formatToParts(now)
  const part = (type: string) => parts.find(p => p.type === type)!.value
  const days = [...serviceDays.values()]
  const current = days.indexOf(part('weekday')) * 1440 + Number(part('hour')) * 60 + Number(part('minute'))
  const week = 7 * 1440
  let best = week
  let next = -1
  services.forEach(({ day, time }, index) => {
    const weekday = serviceDays.get(day)
    if (!weekday || !isServiceTime(time)) return
    const [hour, minute] = time.split(':').map(Number)
    const start = days.indexOf(weekday) * 1440 + hour * 60 + minute
    const distance = (start - current + week) % week
    if (distance < best) {
      best = distance
      next = index
    }
  })
  return next
}

export function scheduleSummary(services: ReturnType<typeof serviceSchedule>['services']) {
  return services.map(({ day, time, endTime, endsNextDay, label }) => {
    const range = endTime ? `${time}–${endTime}${endsNextDay ? ' наступного дня' : ''}` : time
    return `${day} ${range}${label ? ` — ${label}` : ''}`
  }).join(' | ') || 'Уточніть час богослужінь'
}
