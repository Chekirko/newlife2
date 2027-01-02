import { defineQuery } from 'next-sanity'
import { startOfKyivDay } from '@/lib/utils'

// ============================================
// EVENTS LIST PAGE QUERIES (pagination, detail)
// ============================================

export function eventTimeParams(now = new Date()) {
  return { today: startOfKyivDay(now), now: now.toISOString() }
}

// Same cutoffs as the homepage: Kyiv calendar day for events, exact deadline for notices.
const CURRENT = `select(
  type == "подія" => dateTime(startDate) >= dateTime($today),
  dateTime(coalesce(activeUntil, startDate)) >= dateTime($now)
)`

const HOME_EVENT = `_type == "event" && defined(startDate) && defined(slug.current) && defined(title) && ${CURRENT}`

/** The notice can refer to a later event, outside the first three posters. */
export const EVENTS_QUERY = defineQuery(`{
  "upcoming": *[${HOME_EVENT}] | order(dateTime(startDate) asc, _id asc)[0...3] {
    _id, title, "slug": slug.current, startDate,
    "image": select(defined(image.asset->url) => image),
    "imageDimensions": image.asset->metadata.dimensions
  },
  "important": *[${HOME_EVENT} && isImportant == true] | order(dateTime(startDate) asc, _id asc)[0] {
    title, "slug": slug.current, startDate
  }
}`)

/** Pin the next dated item before slicing. Older notices can remain active past their start. */
export const EVENTS_PAGINATED_QUERY = defineQuery(`
  *[_type == "event" && defined(startDate)] {
    _id, startDate, "current": ${CURRENT}, type, title, slug, tag, description, location, image
  } | order((_id == $featuredId) desc, current desc, select(current => dateTime(startDate)) asc, dateTime(startDate) desc, _id asc) [$start...$end] {
    _id,
    current,
    type,
    title,
    "slug": slug.current,
    startDate,
    tag,
    description,
    location,
    "image": select(defined(image.asset->url) => image),
    "imageDimensions": image.asset->metadata.dimensions
  }
`)

export const EVENTS_SUMMARY_QUERY = defineQuery(`{
  "total": count(*[_type == "event" && defined(startDate)]),
  "current": count(*[_type == "event" && defined(startDate) && ${CURRENT}]),
  "featuredId": (*[_type == "event" && dateTime(startDate) >= dateTime($today) && ${CURRENT}]
    | order(dateTime(startDate) asc, _id asc))[0]._id
}`)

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
