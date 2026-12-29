import { defineQuery } from 'next-sanity'

// ============================================
// NEWS LIST PAGE QUERIES (pagination, sidebar)
// ============================================

export const NEWS_MINISTRY_TITLE_QUERY = defineQuery(`
  *[_type == "ministry" && slug.current == $ministry][0].title
`)

/** The ministry archive and category tabs are separate views. */
export const NEWS_PAGINATED_QUERY = defineQuery(`
  *[_type == "news" && select(
    $ministry != "" => $ministry in ministries[]->slug.current,
    defined($category) && $category != "" => mainCategory == $category,
    true
  )] | order(publishedAt desc, _id asc) [$start...$end] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    mainCategory,
    text,
    "image": select(defined(image.asset->url) => image)
  }
`)

/** Keep the same filter as NEWS_PAGINATED_QUERY. */
export const NEWS_COUNT_QUERY = defineQuery(`
  count(*[_type == "news" && select(
    $ministry != "" => $ministry in ministries[]->slug.current,
    defined($category) && $category != "" => mainCategory == $category,
    true
  )])
`)

/** 10 most recent news for sidebar (no filter) */
export const NEWS_RECENT_QUERY = defineQuery(`
  *[_type == "news"] | order(publishedAt desc, _id asc) [0...10] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    "image": select(defined(image.asset->url) => image)
  }
`)

/** Counts cover the entire archive, independent of the selected page. */
export const NEWS_CATEGORIES_QUERY = defineQuery(`
  {
    "priority": *[_type == "siteSettings"][0].newsCategoryOrder,
    "categories": *[_type == "news"].mainCategory
  }
`)
