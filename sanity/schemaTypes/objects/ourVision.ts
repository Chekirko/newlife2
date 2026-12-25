import { defineField } from 'sanity'
import { initialVision, visionPath } from '../../../lib/our-vision'
import { OurVisionInput } from '../../components/OurVisionInput'
import { accentText } from './accentText'

function photo(name: 'mainPhoto' | 'detailPhoto', title: string) {
  return defineField({
    name, title, type: 'image',
    options: { hotspot: true },
    fields: [defineField({ name: 'alt', title: 'Опис фото для читачів екрана', type: 'string' })],
    description: 'Позначте точку фокуса й перевірте опис після заміни. Можна залишити поле порожнім.',
  })
}

export const ourVision = defineField({
  type: 'object',
  name: 'ourVision',
  title: 'Хто ми й місія',
  group: 'ourVision',
  initialValue: initialVision,
  components: { input: OurVisionInput },
  fields: [
    defineField({ name: 'visible', title: 'Показувати секцію', type: 'boolean' }),
    defineField({ name: 'preTitle', title: 'Надзаголовок з рискою', type: 'string' }),
    defineField({
      name: 'heading', title: 'Заголовок', type: 'array', of: accentText,
      validation: rule => rule.max(1).error('Використайте один абзац для заголовка'),
    }),
    defineField({ name: 'intro', title: 'Вступ', type: 'array', of: accentText }),
    defineField({ name: 'missionLabel', title: 'Підпис місії', type: 'string' }),
    defineField({ name: 'mission', title: 'Місія', type: 'array', of: accentText }),
    defineField({ name: 'linkText', title: 'Текст посилання', type: 'string' }),
    defineField({
      name: 'linkPath', title: 'Адреса сторінки на сайті', type: 'string',
      description: 'Наприклад, /about або /contact#map. Очистіть адресу, щоб приховати посилання.',
      validation: rule => rule.custom(value => !value || !!visionPath(value) || 'Вкажіть шлях від / без пробілів'),
    }),
    photo('mainPhoto', 'Велике фото'),
    photo('detailPhoto', 'Мале фото'),
  ],
})
