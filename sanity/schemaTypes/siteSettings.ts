import { defineType, defineField } from 'sanity'
import { SOCIAL_PLATFORM_OPTIONS } from '../../lib/social'
import { checkServiceEnd, isServiceTime, serviceDay, serviceDays, servicePreview } from '../../lib/service-schedule'

// =========================================
// SITE SETTINGS — singleton document holding the church's real-world data
// (name, address, contacts, service times, socials, geo, OG defaults).
//
// Enforced as a singleton via `sanity/structure.ts` (one fixed item) and
// `sanity.config.ts` (create/delete/duplicate actions removed). Frontend
// reads it through `getSiteSettings()`, which falls back to `lib/church.ts`
// for empty fields except the schedule.
// =========================================

export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Налаштування сайту',
  type: 'document',
  icon: () => '⚙️',
  groups: [
    { name: 'general', title: 'Загальне', default: true },
    { name: 'contacts', title: 'Контакти' },
    { name: 'schedule', title: 'Розклад' },
    { name: 'live', title: 'Трансляція' },
    { name: 'news', title: 'Новини' },
    { name: 'footer', title: 'Футер' },
    { name: 'social', title: 'Соцмережі' },
    { name: 'seo', title: 'SEO / OG' },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Назва церкви',
      type: 'string',
      group: 'general',
      validation: (rule) => rule.required().error("Назва обов'язкова"),
    }),
    defineField({
      name: 'legalName',
      title: 'Офіційна назва',
      type: 'string',
      group: 'general',
      description: 'Повна юридична назва релігійної громади',
    }),
    defineField({
      name: 'city',
      title: 'Місто',
      type: 'string',
      group: 'general',
    }),

    defineField({
      name: 'newsCategoryOrder',
      group: 'news',
      title: 'Перші рубрики в каталозі новин',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Введіть точні назви основних категорій і перетягніть їх у потрібному порядку. Решта з’являться за абеткою. Рубрики без опублікованих новин не показуються.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'footerMinistries',
      title: 'Служіння у футері',
      group: 'footer',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'ministry' }], weak: true, options: { disableNew: true } }],
      description: 'Оберіть до п’яти служінь і перетягніть їх у потрібному порядку. Без добірки залишиться посилання «Усі служіння». Порядок у каталозі не зміниться.',
      validation: (rule) => rule.max(5).unique(),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      group: 'contacts',
      validation: (rule) => rule.email().error('Некоректний email'),
    }),
    defineField({
      name: 'phone',
      title: 'Телефон (E.164)',
      type: 'string',
      group: 'contacts',
      description: 'Формат для tel: та schema — наприклад +380633697532',
    }),
    defineField({
      name: 'phoneDisplay',
      title: 'Телефон (для показу)',
      type: 'string',
      group: 'contacts',
      description: 'Як телефон відображається на сайті — наприклад +38 (063) 369-75-32',
    }),

    defineField({
      name: 'address',
      title: 'Адреса',
      type: 'object',
      group: 'contacts',
      fields: [
        defineField({ name: 'street', title: 'Вулиця', type: 'string' }),
        defineField({ name: 'city', title: 'Місто', type: 'string' }),
        defineField({ name: 'district', title: 'Район', type: 'string' }),
        defineField({ name: 'region', title: 'Область', type: 'string' }),
        defineField({ name: 'postalCode', title: 'Поштовий індекс', type: 'string' }),
        defineField({
          name: 'country',
          title: 'Країна (ISO 3166-1 alpha-2)',
          type: 'string',
          description: 'Двобуквений код, наприклад UA',
        }),
        defineField({
          name: 'full',
          title: 'Повна адреса (один рядок)',
          type: 'string',
          description: 'Використовується для геокодування мапи',
        }),
      ],
    }),

    defineField({
      name: 'geo',
      title: 'Координати',
      type: 'geopoint',
      group: 'contacts',
      description: 'Точний пін церкви для мапи та schema',
    }),

    defineField({
      name: 'social',
      title: 'Соцмережі',
      type: 'array',
      group: 'social',
      description:
        'Додавайте, прибирайте та змінюйте порядок соцмереж. Іконку й колір підставлено автоматично за платформою.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Платформа',
              type: 'string',
              options: { list: SOCIAL_PLATFORM_OPTIONS },
              validation: (rule) => rule.required().error('Оберіть платформу'),
            }),
            defineField({
              name: 'url',
              title: 'Посилання',
              type: 'url',
              validation: (rule) =>
                rule
                  .required()
                  .uri({ scheme: ['http', 'https'] })
                  .error('Вкажіть коректне посилання (http/https)'),
            }),
            defineField({
              name: 'label',
              title: 'Підпис',
              type: 'string',
              description: 'Назва для іконки (обов’язково для «Інша»; для решти — необов’язково)',
            }),
          ],
          preview: {
            select: { platform: 'platform', url: 'url', label: 'label' },
            prepare({ platform, url, label }) {
              return {
                title: label || platform || 'Соцмережа',
                subtitle: url || undefined,
              }
            },
          },
        },
      ],
    }),

    defineField({
      name: 'services',
      title: 'Розклад богослужінь',
      type: 'array',
      group: 'schedule',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Назва',
              type: 'string',
              description: 'Наприклад: Недільне богослужіння',
            }),
            defineField({
              name: 'day',
              title: 'День',
              type: 'string',
              options: { list: Array.from(serviceDays.keys()) },
              validation: (rule) => rule.required().custom((day) =>
                serviceDay(day) ? true : 'Оберіть день тижня',
              ),
            }),
            defineField({
              name: 'time',
              title: 'Час початку',
              type: 'string',
              description: 'ГГ:ХХ, наприклад 11:00',
              validation: (rule) => rule.required().custom((time) =>
                isServiceTime(time) || 'Вкажіть початок у форматі ГГ:ХХ від 00:00 до 23:59',
              ),
            }),
            defineField({
              name: 'endTime',
              title: 'Час завершення',
              type: 'string',
              description: 'Якщо час завершення невідомий, залиште поле порожнім.',
              validation: (rule) => rule.custom((endTime, context) => {
                const service = context.parent as { time?: string; endsNextDay?: boolean } | undefined
                return checkServiceEnd(service?.time, endTime, service?.endsNextDay)
              }),
            }),
            defineField({
              name: 'endsNextDay',
              title: 'Завершується наступного дня',
              type: 'boolean',
              description: 'Позначте, якщо зустріч триває після півночі, наприклад з 22:00 до 01:00.',
            }),
          ],
          preview: {
            select: { title: 'label', day: 'day', time: 'time', endTime: 'endTime', endsNextDay: 'endsNextDay' },
            prepare({ title, day, time, endTime, endsNextDay }) {
              return {
                title: title || 'Служіння',
                subtitle: servicePreview(day, time, endTime, endsNextDay),
              }
            },
          },
        },
      ],
    }),

    defineField({
      name: 'liveStream',
      title: 'Пряма трансляція',
      type: 'object',
      group: 'live',
      description:
        'Банер «Наживо» на /media зʼявляється автоматично, коли канал у прямому ефірі. Достатньо вказати ID каналу — посилання щоразу вставляти не треба.',
      fields: [
        defineField({
          name: 'channelId',
          title: 'ID YouTube-каналу',
          type: 'string',
          description:
            'Наприклад: UCxxxxxxxxxxxxxxxxxxxxxx. Сайт сам перевіряє, чи канал у ефірі, і показує трансляцію. (Потрібен ключ YOUTUBE_API_KEY у налаштуваннях середовища.)',
        }),
        defineField({
          name: 'label',
          title: 'Підпис',
          type: 'string',
          description: 'Наприклад: Недільне богослужіння наживо',
        }),
      ],
    }),

    defineField({
      name: 'ogImage',
      title: 'OG-зображення за замовчуванням',
      type: 'image',
      group: 'seo',
      options: { hotspot: true },
      description: 'Прев’ю-картинка для соцмереж, коли сторінка не має власної',
    }),
    defineField({
      name: 'defaultDescription',
      title: 'Опис за замовчуванням',
      type: 'text',
      group: 'seo',
      rows: 3,
      description: 'Мета-опис за замовчуванням для сторінок без власного',
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Налаштування сайту' }
    },
  },
})
