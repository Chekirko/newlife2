// ============================================
// Shared utility functions
// ============================================

const MONTHS_UK = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня',
]

/** Format ISO date string to Ukrainian readable format: "25 грудня 2025" */
export function formatDate(isoDate: string): string {
  const d = new Date(isoDate)
  return `${d.getDate()} ${MONTHS_UK[d.getMonth()]} ${d.getFullYear()}`
}

export const EVENT_TIME_ZONE = 'Europe/Kyiv'

const eventDay = new Intl.DateTimeFormat('uk-UA', {
  timeZone: EVENT_TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric',
})
const eventTime = new Intl.DateTimeFormat('uk-UA', {
  timeZone: EVENT_TIME_ZONE, hour: '2-digit', minute: '2-digit',
})

export function formatEventDay(isoDate: string): string {
  return eventDay.format(new Date(isoDate)).replace(/\s*р\.$/, '')
}

export function formatEventDate(isoDate: string): string {
  return `${formatEventDay(isoDate)}, ${eventTime.format(new Date(isoDate))}`
}

/** UTC instant of midnight at the start of the current Kyiv day. */
export function startOfKyivDay(now: Date): string {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: EVENT_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const part = (type: string) => parts.find(p => p.type === type)!.value
  const midnight = `${part('year')}-${part('month')}-${part('day')}T00:00:00`
  // In Kyiv the DST switch occurs after 00:00 UTC. Noon can have a different offset.
  const offset = new Intl.DateTimeFormat('en', {
    timeZone: EVENT_TIME_ZONE, timeZoneName: 'longOffset',
  }).formatToParts(new Date(`${midnight}Z`)).find(p => p.type === 'timeZoneName')!.value
  return new Date(midnight + offset.replace('GMT', '')).toISOString()
}

/**
 * Serialize a value into a JSON-LD `__html` string, escaping `<` as `<`
 * so CMS-authored content containing `</script>` cannot break out of the
 * surrounding <script type="application/ld+json"> tag.
 */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
