import { defineQuery } from 'next-sanity'

export const HISTORY_PAGE_QUERY = defineQuery(`
  *[_type == "historyPage" && _id == "historyPage"][0]{
    events[]{
      _key, year, title, description,
      photos[]{
        _key, caption, alt, asset,
        "dimensions": asset->metadata.dimensions
      }
    }
  }
`)
