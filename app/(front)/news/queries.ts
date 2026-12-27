import { defineQuery } from 'next-sanity'

// ============================================
// NEWS LIST PAGE QUERIES (pagination, sidebar)
// ============================================

/** Paginated news (optional category filter). Params: $start, $end, $category (nullable) */
export const NEWS_PAGINATED_QUERY = defineQuery(`
  *[_type == "news" && select(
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

/** Count of news (optional category filter). Params: $category (nullable) */
export const NEWS_COUNT_QUERY = defineQuery(`
  count(*[_type == "news" && select(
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
