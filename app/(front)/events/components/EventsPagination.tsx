import Link from 'next/link'

export function eventsHref(page: number) {
  return page === 1 ? '/events' : `/events?page=${page}`
}

interface EventsPaginationProps {
  currentPage: number
  totalPages: number
}

export function EventsPagination({ currentPage, totalPages }: EventsPaginationProps) {
  if (totalPages <= 1) return null

  // Keep both ends reachable even when the archive has hundreds of pages.
  const start = Math.max(2, Math.min(currentPage - 1, totalPages - 3))
  const pages = [1]
  for (let page = start; page < totalPages && page < start + 3; page++) pages.push(page)
  pages.push(totalPages)

  return (
    <nav className="event-pages" aria-label="Сторінки подій">
      {currentPage > 2 && (
        <Link className="event-jump" href="/events#events-list" aria-label="Перша сторінка">
          <i className="fas fa-angles-left" aria-hidden="true" />
        </Link>
      )}
      {currentPage > 1 && (
        <Link href={`${eventsHref(currentPage - 1)}#events-list`} aria-label="Попередня сторінка" rel="prev">
          <i className="fas fa-chevron-left" aria-hidden="true" />
        </Link>
      )}
      {pages.map((page, index) => (
        <div className="event-page" key={page}>
          {index > 0 && page - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}
          {page === currentPage ? (
            <span className="bg-grad-readable" aria-current="page">
              <span className="sr-only">Сторінка </span>{page}<span className="event-total"> з {totalPages}</span>
            </span>
          ) : (
            <Link href={`${eventsHref(page)}#events-list`} aria-label={`Сторінка ${page}`}>{page}</Link>
          )}
        </div>
      ))}
      {currentPage < totalPages && (
        <Link href={`${eventsHref(currentPage + 1)}#events-list`} aria-label="Наступна сторінка" rel="next">
          <i className="fas fa-chevron-right" aria-hidden="true" />
        </Link>
      )}
      {currentPage < totalPages - 1 && (
        <Link className="event-jump" href={`${eventsHref(totalPages)}#events-list`} aria-label="Остання сторінка">
          <i className="fas fa-angles-right" aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}
