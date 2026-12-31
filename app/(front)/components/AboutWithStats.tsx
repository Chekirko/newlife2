import type { AboutContent } from '@/lib/about-data'

export function AboutWithStats({ stats }: { stats: AboutContent['stats'] }) {
  if (!stats.items.length) return null
  return (
    <section className="about-guide text-center" aria-labelledby="stats-title">
      <div className="container-larexa">
        <div>
          <span className="section-label section-label-center">{stats.preTitle}</span>
          <h2 id="stats-title" className="section-title mb-4">{stats.title}</h2>
          <p className="section-intro m-0">{stats.description}</p>
        </div>
        <dl className="guide-stats">
          {stats.items.map(({ label, value }, index) => (
            <div key={index}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
