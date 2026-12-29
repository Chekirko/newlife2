import { redirect } from 'next/navigation'

export type ListPageProps = {
  searchParams: Promise<{ page?: string | string[]; category?: string | string[]; ministry?: string | string[] }>
}

export function listPagination(
  path: '/news' | '/events',
  params: Awaited<ListPageProps['searchParams']>,
) {
  const ministry = path === '/news' && typeof params.ministry === 'string' ? params.ministry.trim() : ''
  const category = path === '/news' && !ministry
    ? (Array.isArray(params.category) ? params.category[0] : params.category)
    : undefined
  const firstPage = ministry ? `/news?ministry=${encodeURIComponent(ministry)}`
    : category ? `${path}?category=${encodeURIComponent(category)}` : path
  const raw = params.page
  const currentPage = raw === undefined ? 1 : Number(raw)
  if (raw !== undefined && (
    typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw) ||
    currentPage === 1 || !Number.isSafeInteger(currentPage)
  )) redirect(firstPage)

  const query = new URLSearchParams()
  if (currentPage > 1) query.set('page', String(currentPage))
  if (category) query.set('category', category)
  if (ministry) query.set('ministry', ministry)
  const canonical = currentPage > 1 ? `${path}?${query}` : firstPage
  return { currentPage, category, ministry, canonical, firstPage }
}
