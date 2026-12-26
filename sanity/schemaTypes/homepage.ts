import { defineType, defineField, defineArrayMember } from 'sanity'
import { CommunityLifeInput } from '../components/CommunityLifeInput'
import { PosterInput, MagazineInput } from '../components/HomeUpdatesInput'
import { posterDefaults, magazineDefaults } from '../../lib/home-updates'
import { pastorGreeting } from './objects/pastorGreeting'
import { ourVision } from './objects/ourVision'

// =========================================
// HOMEPAGE — singleton document holding the homepage's editable content.
//
// =========================================

export const homepageType = defineType({
  name: 'homepage',
  title: 'Головна сторінка',
  type: 'document',
  icon: () => '🏠',
  groups: [
    { name: 'hero', title: 'Перший екран', default: true },
    { name: 'ourVision', title: 'Хто ми' },
    { name: 'pastorGreeting', title: 'Вітання пастора' },
    { name: 'servicePoster', title: 'Афіша' },
    { name: 'whatYouFind', title: 'Що ви знайдете' },
    { name: 'newsMagazine', title: 'Журнал' },
    { name: 'featured', title: 'Актуальне слово' },
    { name: 'testimonials', title: 'Свідчення' },
    { name: 'faq', title: 'Часті запитання' },
  ],
  fields: [
    ourVision,
    pastorGreeting,
    defineField({
      name: 'servicePoster', title: 'Афіша богослужінь', group: 'servicePoster', type: 'object',
      description: 'Дні, час і назви зустрічей редагуйте в «Налаштування сайту» → «Розклад», адресу — у «Контактах». Порожні поля нижче використовують текст підказки.',
      components: { input: PosterInput },
      fields: [
        defineField({ name: 'preTitle', title: 'Надзаголовок', type: 'string', placeholder: posterDefaults.preTitle }),
        defineField({ name: 'title', title: 'Заголовок', type: 'string', placeholder: posterDefaults.title }),
        defineField({ name: 'visitLabel', title: 'Кнопка візиту', type: 'string', placeholder: posterDefaults.visitLabel }),
        defineField({ name: 'mapLabel', title: 'Посилання на карту', type: 'string', placeholder: posterDefaults.mapLabel }),
        defineField({ name: 'emptyMessage', title: 'Повідомлення без розкладу', type: 'string', placeholder: posterDefaults.emptyMessage }),
        defineField({ name: 'contactLabel', title: 'Кнопка без розкладу', type: 'string', placeholder: posterDefaults.contactLabel }),
      ],
    }),
    defineField({
      name: 'newsMagazine', title: 'Журнал новин', group: 'newsMagazine', type: 'object',
      description: 'П’ять останніх публікацій надходять із розділу «Новини». Там змінюйте дату, заголовок, фото й короткий опис. Порожні поля нижче використовують текст підказки.',
      components: { input: MagazineInput },
      fields: [
        defineField({ name: 'preTitle', title: 'Надзаголовок', type: 'string', placeholder: magazineDefaults.preTitle }),
        defineField({ name: 'title', title: 'Заголовок', type: 'string', placeholder: magazineDefaults.title }),
        defineField({ name: 'archiveLabel', title: 'Посилання на всі новини', type: 'string', placeholder: magazineDefaults.archiveLabel }),
      ],
    }),
    defineField({
      name: 'featuredSermon',
      title: 'Актуальне слово (проповідь)',
      type: 'reference',
      group: 'featured',
      weak: true,
      to: [{ type: 'mediaItem' }],
      options: { filter: 'category == "проповідь"' },
      description:
        'Оберіть проповідь для секції «Актуальне слово» на головній. Можна обрати лише одну. Якщо не обрано — показується найновіша.',
    }),
    defineField({
      name: 'hero',
      title: 'Головний банер',
      type: 'object',
      group: 'hero',
      fields: [
        defineField({
          name: 'image',
          title: 'Фонове фото',
          type: 'image',
          options: { hotspot: true },
          description: 'Оберіть оригінал високої якості. Позначте важливу частину кадру для телефонів.',
          validation: rule => rule.required().assetRequired(),
        }),
        defineField({ name: 'preTitle', title: 'Привітання', type: 'string' }),
        defineField({
          name: 'title', title: 'Заголовок', type: 'string',
          validation: rule => rule.required(),
        }),
        defineField({ name: 'subtitle', title: 'Опис', type: 'text', rows: 2 }),
        defineField({
          name: 'buttonText', title: 'Кнопка переходу до карти', type: 'string',
          validation: rule => rule.required(),
        }),
        defineField({
          name: 'secondaryButtonText', title: 'Кнопка переходу до «Про нас»', type: 'string',
          validation: rule => rule.required(),
        }),
      ],
    }),
    // Keep the previous slides intact for rollback.
    defineField({
      hidden: true,
      readOnly: true,
      name: 'heroSlides',
      title: 'Слайди Hero',
      type: 'array',
      group: 'hero',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              title: 'Фонове зображення',
              type: 'image',
              options: { hotspot: true },
            }),
            defineField({
              name: 'preTitle',
              title: 'Над-заголовок',
              type: 'string',
              description: 'Малий текст над заголовком (наприклад: Ласкаво просимо)',
            }),
            defineField({
              name: 'title',
              title: 'Заголовок',
              type: 'string',
            }),
            defineField({
              name: 'subtitle',
              title: 'Підзаголовок',
              type: 'text',
              rows: 2,
            }),
            defineField({ name: 'buttonText', title: 'Кнопка — текст', type: 'string' }),
            defineField({ name: 'buttonHref', title: 'Кнопка — посилання', type: 'string' }),
            defineField({
              name: 'secondaryButtonText',
              title: 'Друга кнопка — текст',
              type: 'string',
            }),
            defineField({
              name: 'secondaryButtonHref',
              title: 'Друга кнопка — посилання',
              type: 'string',
            }),
            defineField({
              name: 'align',
              title: 'Вирівнювання тексту',
              type: 'string',
              options: {
                list: [
                  { title: 'По центру', value: 'center' },
                  { title: 'Ліворуч', value: 'left' },
                  { title: 'Праворуч', value: 'right' },
                ],
                layout: 'radio',
              },
              initialValue: 'center',
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'preTitle', media: 'image' },
            prepare({ title, subtitle, media }) {
              return {
                title: title || 'Слайд',
                subtitle: subtitle || undefined,
                media,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'testimonials',
      title: 'Свідчення',
      type: 'array',
      group: 'testimonials',
      description: 'Відгуки членів церкви. Додавайте, прибирайте та змінюйте порядок перетягуванням.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'quote',
              title: 'Текст відгуку',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Текст відгуку обов'язковий"),
            }),
            defineField({
              name: 'name',
              title: "Ім'я",
              type: 'string',
              validation: (rule) => rule.required().error("Ім'я обов'язкове"),
            }),
            defineField({
              name: 'position',
              title: 'Підпис',
              type: 'string',
              description: 'Наприклад: Член церкви 5 років',
            }),
            defineField({
              name: 'rating',
              title: 'Рейтинг (1–5 зірок)',
              type: 'number',
              validation: (rule) => rule.min(1).max(5).integer(),
            }),
            defineField({
              name: 'avatar',
              title: 'Фото',
              type: 'image',
              options: { hotspot: true },
              description: 'Необов’язкове фото члена церкви',
            }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'quote', media: 'avatar' },
            prepare({ title, subtitle, media }) {
              return {
                title: title || 'Свідчення',
                subtitle: subtitle || undefined,
                media,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'faq',
      title: 'Часті запитання',
      type: 'array',
      group: 'faq',
      description: 'Запитання та відповіді. Додавайте, прибирайте та змінюйте порядок перетягуванням.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              title: 'Запитання',
              type: 'string',
              validation: (rule) => rule.required().error("Запитання обов'язкове"),
            }),
            defineField({
              name: 'answer',
              title: 'Відповідь',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Відповідь обов'язкова"),
            }),
          ],
          preview: {
            select: { title: 'question', subtitle: 'answer' },
            prepare({ title, subtitle }) {
              return {
                title: title || 'Запитання',
                subtitle: subtitle || undefined,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'communityLife',
      title: 'Життя громади',
      type: 'array',
      group: 'whatYouFind',
      description: 'Три блоки по дві теми. Перетягніть блок, щоб змінити порядок разом із фото.',
      validation: rule => rule.length(3).error('Має бути рівно три блоки'),
      components: { input: CommunityLifeInput },
      of: [
        defineArrayMember({
          type: 'object',
          name: 'communityBlock',
          title: 'Блок із двома темами',
          fields: [
            defineField({
              name: 'image', title: 'Спільне фото', type: 'image',
              options: { hotspot: true },
              description: 'Виберіть точку фокуса для квадратного кадру на телефоні.',
            }),
            defineField({ name: 'title', title: 'Перший заголовок', type: 'string', validation: rule => rule.required().regex(/\S/) }),
            defineField({ name: 'description', title: 'Перший опис', type: 'text', rows: 3, validation: rule => rule.required().regex(/\S/) }),
            defineField({ name: 'secondTitle', title: 'Другий заголовок', type: 'string', validation: rule => rule.required().regex(/\S/) }),
            defineField({ name: 'secondDescription', title: 'Другий опис', type: 'text', rows: 3, validation: rule => rule.required().regex(/\S/) }),
          ],
          preview: { select: { title: 'title', subtitle: 'secondTitle', media: 'image' } },
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Головна сторінка' }
    },
  },
})
