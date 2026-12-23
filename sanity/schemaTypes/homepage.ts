import { defineType, defineField } from 'sanity'
import { pastorGreeting } from './objects/pastorGreeting'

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
    { name: 'pastorGreeting', title: 'Вітання пастора' },
    { name: 'featured', title: 'Актуальне слово' },
    { name: 'testimonials', title: 'Свідчення' },
    { name: 'faq', title: 'Часті запитання' },
    { name: 'whatYouFind', title: 'Що ви знайдете' },
  ],
  fields: [
    pastorGreeting,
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
      name: 'whatYouFind',
      title: 'Що ви знайдете',
      type: 'array',
      group: 'whatYouFind',
      description: 'Картки «Більше, ніж просто церква». Іконку оберіть зі списку.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              title: 'Іконка',
              type: 'string',
              options: {
                list: [
                  { title: 'Біблія / Слово', value: 'fas fa-book-bible' },
                  { title: 'Музика / Прославлення', value: 'fas fa-music' },
                  { title: 'Серце / Любов', value: 'fas fa-heart' },
                  { title: 'Допомога (руки)', value: 'fas fa-hands-helping' },
                  { title: 'Діти / Молодь', value: 'fas fa-child' },
                  { title: 'Відкриті двері', value: 'fas fa-door-open' },
                  { title: 'Молитва', value: 'fas fa-pray' },
                  { title: 'Спільнота (люди)', value: 'fas fa-users' },
                  { title: 'Турбота (серце в руці)', value: 'fas fa-hand-holding-heart' },
                  { title: 'Хрест', value: 'fas fa-cross' },
                  { title: 'Голуб / Дух', value: 'fas fa-dove' },
                  { title: 'Зірка', value: 'fas fa-star' },
                ],
              },
              validation: (rule) => rule.required().error('Оберіть іконку'),
            }),
            defineField({
              name: 'title',
              title: 'Заголовок',
              type: 'string',
              validation: (rule) => rule.required().error("Заголовок обов'язковий"),
            }),
            defineField({
              name: 'description',
              title: 'Опис',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Опис обов'язковий"),
            }),
            defineField({
              name: 'image',
              title: 'Зображення',
              type: 'image',
              options: { hotspot: true },
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'description', media: 'image' },
            prepare({ title, subtitle, media }) {
              return {
                title: title || 'Картка',
                subtitle: subtitle || undefined,
                media,
              }
            },
          },
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Головна сторінка' }
    },
  },
})
