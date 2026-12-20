import { defineQuery } from 'next-sanity'
import { startOfKyivDay } from '@/lib/utils'

// ============================================
// EVENTS LIST PAGE QUERIES (pagination, sidebar, detail)
// ============================================

export function eventTimeParams(now = new Date()) {
  return { today: startOfKyivDay(now), now: now.toISOString() }
}

// Same cutoffs as the homepage: Kyiv calendar day for events, exact deadline for notices.
const CURRENT = `select(
  type == "подія" => dateTime(startDate) >= dateTime($today),
  dateTime(coalesce(activeUntil, startDate)) >= dateTime($now)
)`

/** Nearest first, then the archive newest first. Sort before slicing across pages. */
export const EVENTS_PAGINATED_QUERY = defineQuery(`
  *[_type == "event" && defined(startDate)] {
    _id, startDate, "current": ${CURRENT}, type, title, slug, tag, description, image
  } | order(current desc, select(current => dateTime(startDate)) asc, dateTime(startDate) desc, _id asc) [$start...$end] {
    _id,
    current,
    type,
    title,
    "slug": slug.current,
    startDate,
    tag,
    description,
    "image": select(defined(image.asset->url) => image),
    "imageDimensions": image.asset->metadata.dimensions
  }
`)

/** Total count of events (incl. past) */
export const EVENTS_COUNT_QUERY = defineQuery(`
  count(*[_type == "event" && defined(startDate)])
`)

/** Current items only; the page removes duplicates already in the main list. */
export const EVENTS_RECENT_QUERY = defineQuery(`
  *[_type == "event" && defined(startDate) && ${CURRENT}] | order(dateTime(startDate) asc, _id asc) [0...10] {
    _id,
    title,
    "slug": slug.current,
    startDate,
    "image": select(defined(image.asset->url) => image)
  }
`)

/** Single event by slug (detail page) */
export const EVENT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "event" && slug.current == $slug][0] {
    _id,
    "current": ${CURRENT},
    type,
    title,
    "slug": slug.current,
    startDate,
    activeUntil,
    location,
    tag,
    description,
    body[_type != "image" || defined(asset->url)]{ ..., _type == "image" => { ..., "dimensions": asset->metadata.dimensions } },
    "image": select(defined(image.asset->url) => image),
    "imageDimensions": image.asset->metadata.dimensions
  }
`)
