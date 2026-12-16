'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { clsx } from 'clsx'
import { MediaCard, type MediaCardItem } from './MediaCard'
import { Lightbox } from './Lightbox'
import { loadMoreMedia, searchMedia } from '../actions'
import { useBatchFocus } from './useBatchFocus'

// =========================================
// MediaGallery — media library with SERVER-side search/filter that updates only
// the grid (no full-page navigation). Category / speaker / search changes call the
// searchMedia server action inside a transition; the grid dims while loading and
// the result set swaps in place (no remount, so no flicker/stale frame). The URL
// is synced shallowly (history.replaceState) so links stay shareable. The first
// batch comes pre-rendered from the server (direct links / SEO). "Завантажити ще"
// appends the next batch via loadMoreMedia. Clicking a card opens the Lightbox.
// =========================================

const CATEGORIES = [
  { value: '', label: 'Всі' },
  { value: 'трансляція', label: 'Трансляції' },
  { value: 'проповідь', label: 'Проповіді' },
  { value: 'пісня', label: 'Пісні' },
  { value: 'свідчення', label: 'Свідчення' },
  { value: 'вірші', label: 'Вірші' },
  { value: 'програми', label: 'Програми' },
  { value: 'різне', label: 'Різне' },
] as const

interface MediaGalleryProps {
  initialCards: MediaCardItem[]
  total: number
  speakers: string[]
  category: string
  speaker: string
  q: string
}

export function MediaGallery({
  initialCards,
  total: initialTotal,
  speakers,
  category: initialCategory,
  speaker: initialSpeaker,
  q: initialQ,
}: MediaGalleryProps) {
  const [isPending, startTransition] = useTransition()
  const filterVersion = useRef(0)
  const selectedCategory = useRef<HTMLButtonElement>(null)

  // Committed filter state (drives the server action + the shallow URL).
  const [category, setCategory] = useState(initialCategory)
  const [speaker, setSpeaker] = useState(initialSpeaker)
  const [q, setQ] = useState(initialQ)
  const [search, setSearch] = useState(initialQ) // search-box value (debounced into q)

  const [cards, setCards] = useState(initialCards)
  const { grid, focusNextBatch } = useBatchFocus(cards.length)
  const [failure, setFailure] = useState<'filter' | 'more' | null>(null)
  const [total, setTotal] = useState(initialTotal)
  const [active, setActive] = useState<MediaCardItem | null>(null)

  // Apply a new filter: update state, sync the URL shallowly, fetch the first page.
  const applyFilter = useCallback((next: { category: string; speaker: string; q: string }) => {
    const version = ++filterVersion.current
    setCategory(next.category)
    setSpeaker(next.speaker)
    setQ(next.q)
    startTransition(async () => {
      const res = await searchMedia(next).catch(() => null)
      if (version !== filterVersion.current) return
      if (!res) return setFailure('filter')
      setFailure(null)
      // Replacing history during an in-flight action can interrupt Next's action queue.
      window.history.replaceState(null, '', buildUrl(next))
      setCards(res.cards)
      setTotal(res.total)
    })
  }, [startTransition])

  // Back/Forward can restore the original server batch alongside a newer shallow URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const restored = {
      category: params.get('category') ?? '',
      speaker: params.get('speaker') ?? '',
      q: params.get('q') ?? '',
    }
    const matchesBatch = restored.category === initialCategory &&
      restored.speaker === initialSpeaker && restored.q === initialQ
    const version = filterVersion.current
    const timer = matchesBatch ? undefined : setTimeout(() => {
      if (version !== filterVersion.current) return
      setSearch(restored.q)
      applyFilter(restored)
    }, 0)
    return () => {
      clearTimeout(timer)
      // A late response must not replace the URL of the page we navigated to.
      filterVersion.current += 1
    }
  }, [initialCategory, initialSpeaker, initialQ, applyFilter])

  // A category or speaker change commits the current text and cancels the pending search.
  useEffect(() => {
    if (search === q) return
    const t = setTimeout(() => {
      applyFilter({ category, speaker, q: search })
    }, 350)
    return () => clearTimeout(t)
  }, [search, q, category, speaker, applyFilter])

  const onCategory = (value: string) => {
    // Speaker filter only applies to sermons.
    applyFilter({ category: value, speaker: value === 'проповідь' ? speaker : '', q: search })
  }
  const onSpeaker = (value: string) => applyFilter({ category, speaker: value, q: search })

  const loadMore = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isPending) return
    const trigger = event.detail === 0 ? event.currentTarget : null
    const version = filterVersion.current
    startTransition(async () => {
      const more = await loadMoreMedia({ category, speaker, q, start: cards.length }).catch(() => null)
      if (version !== filterVersion.current) return
      if (!more) return setFailure('more')
      setFailure(null)
      if (!more.length) return setTotal(cards.length)
      if (trigger && document.activeElement === trigger) focusNextBatch(trigger)
      setCards((prev) => [...prev, ...more])
    })
  }

  const hasMore = cards.length < total
  let status = total > 0 ? `Показано ${cards.length} з ${total}` : 'Знайдено 0 відео'
  if (isPending) status = 'Завантаження…'
  else if (failure === 'filter') status = 'Не вдалося оновити результати. Залишено попередню добірку.'
  else if (failure === 'more') status = 'Не вдалося завантажити більше відео. Спробуйте ще раз.'

  return (
    <>
      {/* Search */}
      <div className="mx-auto mb-6 max-w-xl">
        <label htmlFor="media-search" className="sr-only">
          Пошук по медіатеці
        </label>
        <div className="relative">
          <i className="fas fa-search pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            id="media-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук за назвою, проповідником, темою…"
            className="w-full rounded-full border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-700 shadow-sm focus:border-primary-text focus:ring-2 focus:ring-primary-text"
          />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex justify-center">
        <div
          role="group"
          aria-label="Фільтр медіа за категорією"
          className="inline-flex flex-wrap justify-center gap-1 rounded-full border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          {CATEGORIES.map((option) => {
            const isActive = category === option.value
            return (
              <button
                key={option.value}
                ref={isActive ? selectedCategory : null}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategory(option.value)}
                className={clsx(
                  'rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                  isActive ? 'bg-grad-readable text-white' : 'text-gray-600 hover:text-gray-900',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Speaker filter — sermons only */}
      {category === 'проповідь' && speakers.length > 0 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <label htmlFor="speaker-filter" className="text-sm text-gray-500">
            Проповідник:
          </label>
          <select
            id="speaker-filter"
            value={speaker}
            onChange={(e) => onSpeaker(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-primary-text"
          >
            <option value="">Усі</option>
            {speakers.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Results count — announced to screen readers */}
      <p className="mt-6 text-center text-sm text-gray-500" role="status" aria-atomic="true">
        {status}
      </p>
      {failure === 'filter' && (
        <button
          type="button"
          className="mx-auto mt-2 block text-primary-text underline"
          disabled={isPending}
          onClick={() => {
            selectedCategory.current?.focus()
            applyFilter({ category, speaker, q: search })
          }}
        >
          Спробувати ще раз
        </button>
      )}

      {/* Grid — dims (opacity) while a new filter is loading, then the result set
          swaps in place and brightens. No remount/exit animation, so cards never
          flicker or briefly show the previous (stale) set. */}
      <div
        aria-busy={isPending}
        className={clsx(
          'mt-4 transition-opacity duration-200 motion-reduce:transition-none',
          isPending && 'pointer-events-none opacity-50',
        )}
      >
        {cards.length > 0 ? (
          <div ref={grid} className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((item) => (
              <MediaCard key={item._id} item={item} onPlay={setActive} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <i className="far fa-play-circle mb-4 block text-5xl text-gray-300" />
            <h2 className="mb-2 text-xl font-semibold text-gray-700">Нічого не знайдено</h2>
            <p className="text-gray-500">Спробуйте інший запит або категорію.</p>
          </div>
        )}
      </div>

      {/* Load more */}
      {hasMore && failure !== 'filter' && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            aria-disabled={isPending}
            className="bg-grad-readable inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-white shadow-sm transition-[background-position] duration-300 aria-disabled:opacity-60"
          >
            {isPending ? (
              <>
                <i className="fas fa-spinner fa-spin" aria-hidden="true" /> Завантаження…
              </>
            ) : (
              <>
                <i className="fas fa-arrow-down" aria-hidden="true" /> Завантажити ще
              </>
            )}
          </button>
        </div>
      )}

      {/* Lightbox */}
      {active?.youtubeId && (
        <Lightbox youtubeId={active.youtubeId} title={active.title} onClose={() => setActive(null)} />
      )}
    </>
  )
}

/** Build a /media URL from the current filter state, omitting empty params. */
function buildUrl({
  category,
  speaker,
  q,
}: {
  category: string
  speaker: string
  q: string
}): string {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (speaker) params.set('speaker', speaker)
  if (q) params.set('q', q)
  const qs = params.toString()
  return qs ? `/media?${qs}` : '/media'
}
