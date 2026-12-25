import { paragraph, type AccentParagraph as Paragraph } from './accent-text'
import type { Homepage, HOMEPAGE_QUERYResult } from '@/sanity/lib/sanity.types'

type StoredLetter = NonNullable<Homepage['pastorGreeting']>
export type PastorLetter = Omit<StoredLetter, 'heading' | 'intro' | 'body' | 'photo'> & {
  heading?: Paragraph[]
  intro?: Paragraph[]
  body?: Paragraph[]
  photo?: StoredLetter['photo'] | null
}
export type LetterProfile = NonNullable<HOMEPAGE_QUERYResult>['greetingProfile'] | null

export const initialLetter = {
  visible: true,
  preTitle: 'Вітання пастора',
  heading: [paragraph('heading', 'Ласкаво просимо до нашої ', 'церковної родини')],
  intro: [paragraph('intro', 'Наша дружня команда завжди готова допомогти вам зрозуміти ваші духовні потреби та підтримати на шляху віри.')],
  body: [
    paragraph('welcome', '', 'Дорогі друзі!', ' Я вірю, що ваш візит на наш сайт — не випадковість. Бог має чудовий план для вашого життя, і ми хочемо допомогти вам відкрити його.'),
    paragraph('community', 'У церкві «Нове Життя» ви знайдете теплу атмосферу, щирі стосунки та можливість зростати духовно. Ми віримо, що разом ми можемо змінювати наше місто та світ навколо.'),
  ],
  authorMode: 'senior',
  linkProfile: true,
  showPhoto: true,
} satisfies PastorLetter
