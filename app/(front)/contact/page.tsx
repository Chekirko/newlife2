import type { Metadata } from 'next'
import { pageUrls } from '@/lib/site'
import { PageHero } from '@/components'
import { ChurchIllustration } from '../about/ChurchIllustration'
import { ContactForm, ContactSchedule, MapEmbed } from './components'
import { getSiteSettings } from '@/lib/site-settings'
import { getPageHeroes } from '@/lib/page-heroes'

export const metadata: Metadata = {
  title: 'Контакти | Церква «Нове Життя»',
  description:
    'Контактна інформація церкви «Нове Життя» в м. Борислав. Адреса, телефон, розклад богослужінь та форма зворотного зв\'язку.',
  ...pageUrls('/contact'),
}

export const revalidate = 60

const EmailIcon = () => (
  <svg aria-hidden="true" className="size-[19px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const PhoneIcon = () => (
  <svg aria-hidden="true" className="size-[19px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

export default async function ContactPage() {
  const [settings, heroes] = await Promise.all([getSiteSettings(), getPageHeroes()])
  const { address, email, phone, phoneDisplay, geo, services } = settings

  const coordinates = `${geo.lat},${geo.lng}`

  return (
    <>
      <PageHero
        title="Контакти"
        backgroundImage={heroes.contactHero}
        breadcrumbs={[
          { label: 'Головна', href: '/' },
          { label: 'Контакти' },
        ]}
      />

      <section className="py-12 md:py-20 text-gray-700">
        <div className="container-larexa">
          <div className="flex flex-col items-center justify-between gap-y-5 gap-x-[5%] mb-14 text-center md:mb-10 md:flex-row md:text-left">
            <div className="max-w-2xl">
              <h2 className="section-title mb-4">Завітайте до нас</h2>
              <p className="section-intro mb-0">
                Ми завжди раді вітати нових людей. Зв&apos;яжіться з нами будь-яким зручним способом
                або завітайте на богослужіння.
              </p>
            </div>
            <div className="w-[78%] max-w-[300px] md:w-[35%] md:max-w-[400px] shrink-0 text-primary-text">
              <ChurchIllustration />
            </div>
          </div>

          <div id="map" className="contact-columns scroll-mt-[140px] lg:scroll-mt-[180px] md:border-t md:border-gray-300 md:pt-9">
            <div className="contact-directory">
              <div>
                <h3 className="card-title mb-2.5">Адреса</h3>
                <p className="mb-[3px] text-[1.125rem] font-semibold text-gray-800">{address.street}</p>
                <p className="mb-0">{address.city}, {address.region}</p>
                <a
                  className="mt-2"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${coordinates}`}
                  target="_blank" rel="noopener noreferrer"
                >
                  <svg className="size-[19px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                    <path d="M21 3 3 10l8 3 3 8Z" />
                  </svg>
                  Прокласти маршрут
                </a>
              </div>

              {services.length > 0 && <ContactSchedule services={services} />}

              <div>
                <h3 className="card-title mb-2.5">Телефон і пошта</h3>
                <div><a href={`tel:${phone}`}><PhoneIcon />{phoneDisplay}</a></div>
                <div><a href={`mailto:${email}`}><EmailIcon />{email}</a></div>
              </div>
            </div>
            <MapEmbed src={`https://maps.google.com/maps?q=${coordinates}&z=17&hl=uk&output=embed`} />
          </div>
        </div>
      </section>

      <section className="bg-gray-100 py-12 md:py-20 text-gray-700">
        <div className="container-larexa contact-columns items-start">
          <ContactForm email={email} />
        </div>
      </section>
    </>
  )
}
