import Link from 'next/link'
import { PageIntro } from './sections/PageHero'

export interface PlaceholderPageProps {
  /** Page title */
  title: string
  /** Short explanation of what will appear here */
  description?: string
}

export function PlaceholderPage({
  title,
  description = 'Ця сторінка зараз у розробці. Невдовзі тут зʼявиться корисний контент.',
}: PlaceholderPageProps) {
  return (
    <section className="detail-page pb-16 lg:pb-24">
      <div className="container-larexa">
        <PageIntro title={title} />
        <div className="max-w-xl mx-auto text-center">
          <span className="bg-grad-readable inline-flex w-16 h-16 rounded-full items-center justify-center mb-6">
            <i className="fas fa-screwdriver-wrench text-white text-2xl" aria-hidden="true" />
          </span>
          <h2 className="section-title mb-3">
            Сторінка у розробці
          </h2>
          <p className="text-gray-700 leading-relaxed mb-8">{description}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/" className="btn btn-grad">
              На головну
            </Link>
            <Link href="/contact" className="btn btn-outline-grad">
              {'Зв\'язатися з нами'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PlaceholderPage
