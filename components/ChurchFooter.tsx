import Image from 'next/image'
import Link from 'next/link'
import { inline, paragraphs } from '@/lib/accent-text'
import { initialVision } from '@/lib/our-vision'
import type { SiteSettings } from '@/lib/site-settings'

export default function ChurchFooter({ settings }: { settings: SiteSettings }) {
  const { address, phone, phoneDisplay, email, social, services, footerMinistries, footerHeading } = settings
  const heading = paragraphs(footerHeading ?? undefined)[0] ?? initialVision.heading[0]

  return (
    <footer className="church-footer">
      <div className="container-larexa">
        <div className="footer-directory">
          <div className="footer-identity">
            <Link href="/" aria-label="Церква «Нове Життя» — головна" className="footer-mark">
              <Image src="/images/logo-white.svg" alt="Нове життя — церква, м. Борислав" width={1203} height={461} />
            </Link>
            <p>{inline(heading)}</p>
            <div className="footer-networks">
              {social.map((s) => (
                <a key={s.platform + s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  <i className={s.icon} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav className="footer-church" aria-label="Про нас">
            <h2 className="card-title">Про нас</h2>
            <Link href="/about">Про церкву</Link>
            <Link href="/history">Історія</Link>
            <Link href="/team">Команда</Link>
          </nav>
          <div className="footer-community">
            <nav aria-label="Життя громади">
              <h2 className="card-title">Життя громади</h2>
              <Link href="/news">Новини</Link>
              <Link href="/events">Події</Link>
            </nav>
            <nav aria-label="Медіа">
              <h2 className="card-title">Медіа</h2>
              <Link href="/media">Відео</Link>
              <Link href="/media/photos">Фото</Link>
            </nav>
          </div>
          <nav className="footer-ministries" aria-label="Служіння">
            <h2 className="card-title">Служіння</h2>
            {footerMinistries?.slice(0, 5).map((ministry) =>
              ministry?.slug?.trim() && ministry.title?.trim() ? (
                <Link key={ministry._id} href={`/ministries/${ministry.slug}`}>{ministry.title}</Link>
              ) : null
            )}
            <Link href="/ministries" className="footer-action">Усі служіння</Link>
          </nav>

          <section className="footer-contacts">
            <h2 className="card-title">Контакти</h2>
            <address>
              <span>{address.street},<br />{address.city}, {address.postalCode}</span>
              <Link className="footer-action" href="/contact#map">Як нас знайти</Link>
              <a href={`tel:${phone}`}>{phoneDisplay}</a>
              <a href={`mailto:${email}`}>{email}</a>
            </address>
          </section>

          {services.length > 0 && (
            <section className="footer-hours">
              <h2 className="card-title">Богослужіння</h2>
              <ul>
                {services.map(({ day, time }, index) => (
                  <li key={index}><span>{day}</span><time dateTime={time}>{time}</time></li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="footer-legal">
          <p>© {new Date().getFullYear()} Церква «Нове Життя». Всі права захищено.</p>
          <Link href="/privacy">Політика конфіденційності</Link>
        </div>
      </div>
    </footer>
  )
}
