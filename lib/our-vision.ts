import type { Homepage } from '@/sanity/lib/sanity.types'
import { paragraph, type AccentParagraph } from './accent-text'

type StoredVision = NonNullable<Homepage['ourVision']>
export type Vision = Omit<StoredVision, 'heading' | 'intro' | 'mission' | 'mainPhoto' | 'detailPhoto'> & {
  heading?: AccentParagraph[]
  intro?: AccentParagraph[]
  mission?: AccentParagraph[]
  mainPhoto?: StoredVision['mainPhoto'] | null
  detailPhoto?: StoredVision['detailPhoto'] | null
}

export function visionPath(path?: string) {
  const value = path?.trim()
  return value?.startsWith('/') && !value.startsWith('//') && !/[\\\s]/.test(value) ? value : null
}

export const initialVision = {
  visible: true,
  preTitle: 'Хто ми',
  heading: [paragraph('heading', 'Люди, які знаходять ', 'Щастя', ' і дарують Його іншим')],
  intro: [paragraph('intro', 'Церква «Нове Життя» — це спільнота людей, які вірять у силу Божої любові та прагнуть ділитися нею з кожним.')],
  missionLabel: 'Наша місія —',
  mission: [paragraph('mission', "Допомагати кожній людині пізнати Бога як джерело істинного Щастя, відновлювати сім'ї та служити громаді через практичну любов, змінюючи атмосферу в Україні.")],
  linkText: 'Дізнатися більше про нас',
  linkPath: '/about',
  mainPhoto: {
    _type: 'image',
    asset: { _type: 'reference', _ref: 'image-1c89248e9da87ae1a34675d8393e5cc2f1b5bd8f-4032x3024-jpg' },
    alt: 'Розмова в колі громади',
    hotspot: { _type: 'sanity.imageHotspot', x: 0.55, y: 0.4, width: 0.6, height: 0.55 },
  },
  detailPhoto: {
    _type: 'image',
    asset: { _type: 'reference', _ref: 'image-787e27e840d8dfc9c0d64b00e41e87d4edbd66c0-1280x576-jpg' },
    alt: 'Фасад церкви «Нове Життя»',
    hotspot: { _type: 'sanity.imageHotspot', x: 0.52, y: 0.5, width: 0.42, height: 0.8 },
  },
} satisfies Vision
