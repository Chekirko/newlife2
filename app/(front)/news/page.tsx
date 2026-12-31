import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { redirect } from 'next/navigation'
import { listPagination, type ListPageProps } from '@/lib/pagination'
import { PageHero } from '@/components'
import { client } from '@/sanity/lib/client'
import { hasImageAsset, urlFor } from '@/sanity/lib/image'
import { getPageHeroes } from '@/lib/page-heroes'
import {
  NEWS_PAGINATED_QUERY,
  NEWS_COUNT_QUERY,
  NEWS_RECENT_QUERY,
  NEWS_CATEGORIES_QUERY,
  NEWS_MINISTRY_TITLE_QUERY,
} from './queries'
import type { SanityNews } from '@/sanity/lib/types'
import { NewsCard } from './components/NewsCard'
import { NewsPagination } from './components/NewsPagination'
import { SidebarRecentPosts } from './components/SidebarRecentPosts'
import { CategoryNav } from '../components/CategoryNav'
import Link from 'next/link'

import { categoryList } from './category-list'

export const revalidate = 60 // Revalidate page every 60 seconds

export async function generateMetadata({ searchParams }: ListPageProps): Promise<Metadata> {
  const { canonical } = listPagination('/news', await searchParams)
  return {
    title: 'Новини | Церква «Нове Життя»',
    description: 'Останні новини та оновлення церкви «Нове Життя» у Бориславі.',
    ...pageUrls(canonical),
  }
}

const ITEMS_PER_PAGE = 6

export default async function NewsPage({ searchParams }: ListPageProps) {
  const { currentPage, category, ministry, firstPage } = listPagination('/news', await searchParams)
  const start = (currentPage - 1) * ITEMS_PER_PAGE
  const filter = { category: category || '', ministry }
  const count = client.fetch<number>(NEWS_COUNT_QUERY, filter)
  if (currentPage > 1 && start >= await count) redirect(firstPage)

  const [news, totalCount, recent, archive, ministryTitle, heroes] = await Promise.all([
    client.fetch<SanityNews[]>(NEWS_PAGINATED_QUERY, { ...filter, start, end: start + ITEMS_PER_PAGE }),
    count,
    ministry ? [] : client.fetch<Pick<SanityNews, '_id' | 'title' | 'slug' | 'publishedAt' | 'image'>[]>(NEWS_RECENT_QUERY),
    ministry ? null : client.fetch(NEWS_CATEGORIES_QUERY),
    ministry ? client.fetch<string | null>(NEWS_MINISTRY_TITLE_QUERY, { ministry }) : null,
    getPageHeroes(),
  ])
  if (ministry && !ministryTitle) redirect('/news')
  if (currentPage > 1 && !news.length) redirect(firstPage)

  const recentPosts = recent
    .filter(post => !news.some(item => item._id === post._id))
    .slice(0, 4)
    .map(post => ({
      ...post,
      imageUrl: hasImageAsset(post.image) ? urlFor(post.image).width(280).height(246).url() : null,
    }))

  return (
    <>
      <PageHero
        title="Новини"
        backgroundImage={heroes.newsHero}
        breadcrumbs={[{ label: 'Головна', href: '/' }, { label: 'Новини' }]}
      />
      <section className="news-archive">
        <div className="container-larexa">
          {ministryTitle && (
            <div className="news-categories flex-wrap justify-between pb-4">
              <Link href={`/ministries/${ministry}`} className="subheading text-gray-800 hover:underline">
                {ministryTitle}
              </Link>
              <Link href="/news" className="updates-link"><span>Усі новини церкви</span></Link>
            </div>
          )}
          {archive && <CategoryNav categories={categoryList(archive)} activeCategory={category || ''} />}
          <div className={`news-edition${recentPosts.length ? ' has-recent' : ''}`}>
            <div className="news-list">
              {news.length ? news.map((item, index) => (
                <NewsCard
                  key={item._id}
                  title={item.title}
                  slug={item.slug}
                  publishedAt={item.publishedAt}
                  mainCategory={item.mainCategory}
                  text={item.text}
                  lead={index === 0}
                  withSidebar={recentPosts.length > 0}
                  imageUrl={hasImageAsset(item.image) ? urlFor(item.image).width(1200).height(675).url() : null}
                />
              )) : (
                <div className="text-center py-12">
                  <h2 className="card-title mb-2">Новин не знайдено</h2>
                  <p>{category ? `Немає новин у категорії «${category}».` : 'Скоро тут з’являться нові публікації.'}</p>
                  {category && <Link className="news-action" href="/news">Скинути фільтр</Link>}
                </div>
              )}
              <NewsPagination currentPage={currentPage} totalPages={Math.ceil(totalCount / ITEMS_PER_PAGE)}
                category={category} ministry={ministry} />
            </div>
            <SidebarRecentPosts posts={recentPosts} />
          </div>
          <div className="news-invite">
            <div>
              <h2 className="card-title mb-1.5">Маєте новину?</h2>
              <p className="text-gray-700">Якщо у вас є цікава новина або свідчення — напишіть нам!</p>
            </div>
            <Link href="/contact" className="news-action">Написати нам <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  )
}
