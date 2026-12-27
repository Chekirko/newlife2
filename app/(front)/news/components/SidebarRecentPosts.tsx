import Link from 'next/link'
import { ImageWithFallback } from '@/components/ui/ImageWithFallback'
import { formatDate } from '@/lib/utils'

interface RecentPost {
  _id: string
  title: string
  slug: string
  publishedAt: string
  imageUrl: string | null
}

export function SidebarRecentPosts({ posts }: { posts: RecentPost[] }) {
  if (!posts.length) return null

  return (
    <aside className="news-recent" aria-labelledby="news-recent-title">
      <h2 id="news-recent-title" className="card-title sidebar-title mb-4">Останні новини</h2>
      <div className="news-thumbnails">
        {posts.map(post => (
          <Link key={post._id} href={`/news/${post.slug}`}>
            <div className="news-photo">
              <ImageWithFallback src={post.imageUrl} alt="" fill sizes="(max-width: 699px) 30vw, 110px" className="object-cover" />
            </div>
            <div>
              <strong className="block font-medium leading-snug">{post.title}</strong>
              <time className="block text-sm text-gray-600 mt-1.5" dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  )
}
