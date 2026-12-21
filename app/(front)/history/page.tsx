import Link from 'next/link'
import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { PageHero } from '@/components'
import { getPageHeroes } from '@/lib/page-heroes'
import { Chronicle } from './Chronicle'
import { getHistory } from './history'
import { Panorama } from './Panorama'
import './chronicle.css'

export const metadata: Metadata = {
  title: 'Історія | Церква «Нове Життя»',
  description: 'Дізнайтеся більше про історію та пройдений шлях нашої церкви.',
  ...pageUrls('/history'),
}

export const revalidate = 60 // Revalidate page every 60 seconds

export default async function HistoryPage() {
  const [heroes, events] = await Promise.all([getPageHeroes(), getHistory()])

  return (
    <>
      <PageHero
        title="Історія"
        backgroundImage={heroes.historyHero}
        breadcrumbs={[
          { label: 'Головна', href: '/' },
          { label: 'Про нас', href: '/about' },
          { label: 'Історія' },
        ]}
      />

      {events.length > 0 && (
        <section aria-labelledby="chronicle-title" className="container-larexa pt-12 lg:pt-16">
          <h2 id="chronicle-title" className="font-alt mb-9 text-center text-[clamp(32px,3.6vw,48px)] font-semibold leading-tight">
            Роки <em className="text-primary-text">і люди</em>
          </h2>
          <Chronicle events={events} />
          <Panorama />
        </section>
      )}

      {/* Call to action */}
      <section className="py-12 bg-white">
        <div className="container-larexa text-center max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Додайте свою історію до нашого шляху!</h2>
          <Link href="/contact" className="btn btn-grad px-8 py-3 rounded hover:shadow-lg transition-shadow">
            Давайте познайомимось
          </Link>
        </div>
      </section>
    </>
  )
}
