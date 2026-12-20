import { defineQuery } from 'next-sanity'

// ============================================
// HOMEPAGE QUERIES
// ============================================

/** Current events/announcements for the homepage slider (soonest first).
 *  "Current" differs by type:
 *   - "подія" (event): visible through the end of its own day (startDate >= $today).
 *   - "оголошення" (announcement): visible until its deadline (activeUntil, else startDate) >= $now.
 *  Params: $now (ISO instant) and $today (Kyiv midnight in UTC). */
export const EVENTS_QUERY = defineQuery(`
  *[_type == "event" && defined(startDate) && (
    (type == "подія" && dateTime(startDate) >= dateTime($today)) ||
    (type != "подія" && dateTime(coalesce(activeUntil, startDate)) >= dateTime($now))
  )]
    | order(startDate asc) {
    _id,
    type,
    title,
    "slug": slug.current,
    startDate,
    tag,
    description,
    "image": select(defined(image.asset->url) => image)
  }
`)

/** Senior pastor for the homepage greeting: title "Старший пастор", excluding
 *  honorary ministers. Returns one (lowest order) or null. */
export const SENIOR_PASTOR_QUERY = defineQuery(`
  *[_type == "teamMember" && title == "Старший пастор" && !("honorary" in category)]
    | order(order asc)[0] {
    name,
    title,
    photo
  }
`)
