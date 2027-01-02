import { defineType, defineField } from 'sanity'
import { EVENT_TIME_ZONE } from '../../lib/utils'
import { richTextBlocks } from './objects/richText'
import { TagInput } from '../components/TagInput'

export const eventType = defineType({
  name: 'event',
  title: 'Події / оголошення',
  type: 'document',
  icon: () => '📅',
  fields: [
    defineField({
      name: 'type',
      title: 'Тип',
      type: 'string',
      options: {
        list: [
          { title: 'Подія', value: 'подія' },
          { title: 'Оголошення', value: 'оголошення' },
        ],
        layout: 'radio',
      },
      initialValue: 'подія',
      validation: (rule) => rule.required().error('Оберіть тип'),
    }),
    defineField({
      name: 'title',
      title: 'Назва',
      type: 'string',
      validation: (rule) => rule.required().error('Назва обовʼязкова'),
    }),
    defineField({
      name: 'slug',
      title: 'URL-ідентифікатор',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required().error('Slug обовʼязковий'),
    }),
    defineField({
      name: 'startDate',
      title: 'Дата та час',
      type: 'datetime',
      description: 'Коли відбувається подія (або дата оголошення). Використовується для сортування, показу та schema.',
      validation: (rule) => rule.required().error('Дата обовʼязкова'),
    }),
    defineField({
      name: 'isImportant',
      title: 'Особливо важлива подія',
      type: 'boolean',
      initialValue: false,
      description:
        'Показувати під головним фото, доки запис актуальний. Якщо позначено кілька записів, видно перший за датою.',
    }),
    defineField({
      name: 'activeUntil',
      title: 'Актуально до',
      type: 'datetime',
      description:
        'Для оголошень. Без дедлайну діє до вказаної дати й часу. Подія завжди актуальна до кінця дня проведення за Києвом.',
    }),
    defineField({
      name: 'location',
      title: 'Місце',
      type: 'string',
      description: 'Необовʼязково. Адреса чи назва місця проведення.',
    }),
    defineField({
      name: 'tag',
      title: 'Мітка',
      type: 'string',
      description: 'Оберіть зі списку або впишіть свою',
      options: {
        list: [
          { title: 'Подія', value: 'Подія' },
          { title: 'Конференція', value: 'Конференція' },
          { title: 'Родина', value: 'Родина' },
          { title: 'Навчання', value: 'Навчання' },
          { title: 'Свято', value: 'Свято' },
          { title: 'Молодь', value: 'Молодь' },
          { title: 'Служіння', value: 'Служіння' },
        ],
      },
      components: { input: TagInput },
    }),
    defineField({
      name: 'description',
      title: 'Короткий опис',
      type: 'text',
      rows: 4,
      description: 'Анонс для каталогу подій і сторінки без повного тексту.',
    }),
    defineField({
      name: 'body',
      title: 'Повний текст',
      type: 'array',
      of: richTextBlocks,
      description:
        'Детальна інформація на сторінці події з форматуванням (необовʼязково).',
    }),
    defineField({
      name: 'image',
      title: 'Зображення',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
  orderings: [
    {
      title: 'За датою (новіші спершу)',
      name: 'startDateDesc',
      by: [{ field: 'startDate', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      type: 'type',
      startDate: 'startDate',
      isImportant: 'isImportant',
      media: 'image',
    },
    prepare({ title, type, startDate, media, isImportant }) {
      const date = startDate
        ? new Date(startDate).toLocaleDateString('uk-UA', {
            timeZone: EVENT_TIME_ZONE,
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : 'без дати'
      return {
        title: title || 'Без назви',
        subtitle: [isImportant && 'Важливо', type, date].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
