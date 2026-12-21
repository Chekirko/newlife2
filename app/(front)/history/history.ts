import type { PhotoItem } from '@/components/ui/ImageLightbox'
import { initialHistory, isHistoryYear, TODAY } from '@/lib/history-data'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, originalImageUrl, urlFor } from '@/sanity/lib/image'
import type { HISTORY_PAGE_QUERYResult } from '@/sanity/lib/sanity.types'
import { HISTORY_PAGE_QUERY } from './queries'

export type HistoryPhoto = PhotoItem & { caption: string }
export type HistoryEvent = (typeof initialHistory)[number] & { photos: HistoryPhoto[] }

// Only before first publication. The editor controls every photo after that.
function currentPhotos(): HistoryPhoto[] {
  return [
    { id: 'news5', caption: 'Недільне зібрання', height: 853 },
    { id: 'news1', caption: 'Громада біля Дому молитви', height: 576 },
    { id: 'news6', caption: 'Люди нашої церкви', height: 853 },
  ].map(({ id, caption, height }) => ({
    id, caption, alt: caption, width: 1280, height,
    fullUrl: `/images/${id}.jpg`, thumbUrl: `/images/${id}.jpg`,
  }))
}

export async function getHistory(): Promise<HistoryEvent[]> {
  const page = await client.fetch<HISTORY_PAGE_QUERYResult>(HISTORY_PAGE_QUERY, {}, {
    next: { revalidate: 60 },
  })
  if (!page) {
    return initialHistory.map(event => ({
      ...event, photos: event.year === TODAY ? currentPhotos() : [],
    }))
  }

  const entries: HistoryEvent[] = []
  for (const item of page.events ?? []) {
    const year = item?.year?.trim()
    const title = item?.title?.trim()
    const description = item?.description?.trim()
    if (!item?._key || !year || !isHistoryYear(year) || !title || !description) continue

    const photos: HistoryPhoto[] = []
    for (const photo of item.photos ?? []) {
      const { width, height } = photo?.dimensions ?? {}
      if (!photo?._key || !hasImageAsset(photo) || !width || !height || width < 1 || height < 1) continue
      const caption = photo.caption?.trim() ?? ''
      photos.push({
        id: photo._key, width, height, caption,
        alt: photo.alt?.trim() || caption || `${title}, фото ${photos.length + 1}`,
        thumbUrl: urlFor(photo).width(180).height(124).fit('crop').url(),
        fullUrl: originalImageUrl(photo),
      })
      if (photos.length === 10) break
    }
    entries.push({ _key: item._key, year, title, description, photos })
  }

  const rank = (entry: HistoryEvent) => entry.year === TODAY ? 10000 : Number(entry.year)
  return entries.sort((a, b) => rank(b) - rank(a))
}
