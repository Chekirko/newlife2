import { redirect } from 'next/navigation'

export type ListPageProps = {
  searchParams: Promise<{ page?: string | string[]; category?: string | string[] }>
}

export function listPagination(
  path: '/news' | '/events',
  params: Awaited<ListPageProps['searchParams']>,
) {
  const category = path === '/news'
    ? (Array.isArray(params.category) ? params.category[0] : params.category)
    : undefined
  const firstPage = category ? `${path}?category=${encodeURIComponent(category)}` : path
  const raw = params.page
  const currentPage = raw === undefined ? 1 : Number(raw)
  if (raw !== undefined && (
    typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw) ||
    currentPage === 1 || !Number.isSafeInteger(currentPage)
  )) redirect(firstPage)

  const query = new URLSearchParams()
  if (currentPage > 1) query.set('page', String(currentPage))
  if (category) query.set('category', category)
  const canonical = currentPage > 1 ? `${path}?${query}` : firstPage
  return { currentPage, category, canonical, firstPage }
}
