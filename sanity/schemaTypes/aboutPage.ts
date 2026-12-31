import { defineType, defineField } from 'sanity'
import { createElement } from 'react'
import { beliefSymbols, getBeliefSymbol } from '../../lib/belief-symbols'
import { BeliefSymbol } from '../../components/BeliefSymbol'
import { internalPath } from '../../lib/internal-path'
import { serviceDays } from '../../lib/service-schedule'
import { TagInput } from '../components/TagInput'

// =========================================
// ABOUT PAGE — singleton document holding the /about page's editable content
// Enforced as a singleton via `sanity/structure.ts` (one fixed item) and
// `sanity.config.ts` (create/delete/duplicate removed). The frontend reads it
// through `getAboutPage()` (lib/about.ts), which merges CMS values over the
// `ABOUT_FALLBACK` defaults (lib/about-data.ts) field-by-field.
// =========================================

function guidePhoto(name: string, group: string, title: string) {
  return defineField({
    name, group, title, type: 'image',
    options: { hotspot: true },
    description: 'Виберіть фото й точку фокуса. Якщо прибрати фото, залишиться текст.',
    fields: [defineField({ name: 'alt', title: 'Опис фото для читачів екрана', type: 'string' })],
  })
}

function guideLink(name: string, group: string, title: string, path: string) {
  return defineField({
    name, group, title, type: 'string', initialValue: path,
    description: `Внутрішня адреса. Якщо порожньо, використовується ${path}.`,
    validation: rule => rule.custom(value =>
      !value || internalPath(value) ? true : 'Вкажіть шлях на сайті, наприклад /contact#map'),
  })
}

export const aboutPageType = defineType({
  name: 'aboutPage',
  title: 'Сторінка «Про нас»',
  type: 'document',
  icon: () => 'ℹ️',
  groups: [
    { name: 'hero', title: 'Заголовок (Hero)', default: true },
    { name: 'whoWeAre', title: 'Хто ми + місія' },
    { name: 'history', title: 'Історія' },
    { name: 'beliefs', title: 'Віровчення' },
    { name: 'values', title: 'Цінності' },
    { name: 'whatToExpect', title: 'Чого очікувати' },
    { name: 'leadership', title: 'Керівництво' },
    { name: 'stats', title: 'Статистика' },
    { name: 'finalCta', title: 'Фінальний заклик' },
  ],
  fields: [
    // --- HERO ---
    defineField({
      name: 'heroTitle',
      title: 'Заголовок банера',
      type: 'string',
      group: 'hero',
    }),

    // --- WHO WE ARE + MISSION ---
    defineField({ name: 'whoPreTitle', title: 'Над-заголовок', type: 'string', group: 'whoWeAre' }),
    defineField({ name: 'whoHeading', title: 'Заголовок', type: 'string', group: 'whoWeAre' }),
    defineField({
      name: 'denomination',
      title: 'Хто ми (деномінація)',
      type: 'text',
      rows: 3,
      group: 'whoWeAre',
    }),
    defineField({ name: 'missionLabel', title: 'Підпис над місією', type: 'string', group: 'whoWeAre' }),
    defineField({ name: 'mission', title: 'Місія', type: 'text', rows: 3, group: 'whoWeAre' }),

    // --- HISTORY ---
    defineField({ name: 'historyPreTitle', title: 'Над-заголовок', type: 'string', group: 'history' }),
    defineField({ name: 'historyTitle', title: 'Заголовок', type: 'string', group: 'history' }),
    defineField({
      name: 'historyParagraphs',
      title: 'Абзаци історії',
      type: 'array',
      of: [{ type: 'text', rows: 4 }],
      group: 'history',
      description: 'Короткий наратив. Повна хронологія — на сторінці /history.',
    }),

    // --- BELIEFS ---
    defineField({ name: 'beliefsPreTitle', title: 'Над-заголовок', type: 'string', group: 'beliefs' }),
    defineField({ name: 'beliefsTitle', title: 'Заголовок', type: 'string', group: 'beliefs' }),
    defineField({
      name: 'beliefs',
      title: 'Пункти віровчення',
      type: 'array',
      group: 'beliefs',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'iconKey',
              title: 'Символ',
              type: 'string',
              description: 'Без вибору зберігається початковий символ. Нові пункти отримують оливкову гілку.',
              options: { list: beliefSymbols.map(({ title, value }) => ({ title, value })) },
            }),
            defineField({
              name: 'title',
              title: 'Заголовок',
              type: 'string',
              validation: (rule) => rule.required().error("Заголовок обов'язковий"),
            }),
            defineField({
              name: 'text',
              title: 'Текст',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Текст обов'язковий"),
            }),
          ],
          preview: {
            select: { key: '_key', iconKey: 'iconKey', title: 'title', subtitle: 'text' },
            prepare({ key, iconKey, title, subtitle }) {
              return {
                title: title || 'Пункт',
                subtitle: subtitle || undefined,
                media: createElement(BeliefSymbol, { path: getBeliefSymbol(key, iconKey).path }),
              }
            },
          },
        },
      ],
    }),

    // --- VALUES ---
    defineField({ name: 'valuesPreTitle', title: 'Над-заголовок', type: 'string', group: 'values' }),
    defineField({ name: 'valuesTitle', title: 'Заголовок', type: 'string', group: 'values' }),
    defineField({ name: 'valuesDescription', title: 'Опис', type: 'text', rows: 2, group: 'values' }),
    defineField({
      name: 'values',
      title: 'Цінності',
      type: 'array',
      group: 'values',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'iconKey',
              title: 'Іконка',
              type: 'string',
              options: {
                list: [
                  { title: 'Серце / Любов', value: 'heart' },
                  { title: 'Книга / Писання', value: 'book' },
                  { title: 'Дух / Молитва', value: 'spirit' },
                  { title: 'Спільнота', value: 'community' },
                  { title: 'Милосердя', value: 'mercy' },
                  { title: 'Місія', value: 'mission' },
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
              name: 'text',
              title: 'Текст',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Текст обов'язковий"),
            }),
            defineField({
              name: 'featured',
              title: 'Попереднє виділення картки',
              type: 'boolean',
              hidden: true, // Keep stored values readable. All cards now use the gradient.
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'text' },
            prepare({ title, subtitle }) {
              return { title: title || 'Цінність', subtitle: subtitle || undefined }
            },
          },
        },
      ],
    }),

    // --- WHAT TO EXPECT ---
    guidePhoto('expectPhoto', 'whatToExpect', 'Фото богослужіння'),
    defineField({ name: 'expectPreTitle', title: 'Над-заголовок', type: 'string', group: 'whatToExpect' }),
    defineField({ name: 'expectTitle', title: 'Заголовок', type: 'string', group: 'whatToExpect' }),
    defineField({ name: 'expectDescription', title: 'Опис', type: 'text', rows: 2, group: 'whatToExpect' }),
    defineField({
      name: 'whatToExpect',
      title: 'Пункти «Чого очікувати»',
      type: 'array',
      group: 'whatToExpect',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              title: 'Іконка',
              type: 'string',
              description:
                'Перші п’ять символів контурні. Можна вписати інший клас Font Awesome, наприклад fas fa-heart.',
              options: {
                list: [
                  { title: 'Двері / Зустріч', value: 'fas fa-handshake' },
                  { title: 'Книга / Богослужіння', value: 'fas fa-music' },
                  { title: 'Діти', value: 'fas fa-child' },
                  { title: 'Одяг', value: 'fas fa-shirt' },
                  { title: 'Локація / Як знайти', value: 'fas fa-location-dot' },
                  { title: 'Час / Тривалість', value: 'fas fa-clock' },
                  { title: 'Кава / Спілкування', value: 'fas fa-mug-hot' },
                  { title: 'Паркінг', value: 'fas fa-square-parking' },
                ],
              },
              components: { input: TagInput },
              validation: (rule) => rule.required().error('Оберіть або впишіть іконку'),
            }),
            defineField({
              name: 'title',
              title: 'Заголовок',
              type: 'string',
              validation: (rule) => rule.required().error("Заголовок обов'язковий"),
            }),
            defineField({
              name: 'text',
              title: 'Текст',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required().error("Текст обов'язковий"),
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'text' },
            prepare({ title, subtitle }) {
              return { title: title || 'Пункт', subtitle: subtitle || undefined }
            },
          },
        },
      ],
    }),
    defineField({ name: 'expectCtaText', title: 'Кнопка — текст', type: 'string', group: 'whatToExpect' }),
    guideLink('expectCtaPath', 'whatToExpect', 'Кнопка — адреса', '/contact#map'),

    // --- LEADERSHIP ---
    guidePhoto('leadershipPhoto', 'leadership', 'Спільне фото зі збільшенням'),
    defineField({ name: 'leadershipPreTitle', title: 'Над-заголовок', type: 'string', group: 'leadership' }),
    defineField({ name: 'leadershipTitle', title: 'Заголовок', type: 'string', group: 'leadership' }),
    defineField({ name: 'leadershipIntro', title: 'Текст', type: 'text', rows: 3, group: 'leadership' }),
    defineField({ name: 'leadershipCtaText', title: 'Посилання — текст', type: 'string', group: 'leadership' }),
    guideLink('leadershipCtaPath', 'leadership', 'Посилання — адреса', '/team'),

    // --- STATS (headings + the numbers) ---
    defineField({ name: 'statsPreTitle', title: 'Над-заголовок', type: 'string', group: 'stats' }),
    defineField({ name: 'statsTitle', title: 'Заголовок', type: 'string', group: 'stats' }),
    defineField({ name: 'statsDescription', title: 'Опис', type: 'text', rows: 2, group: 'stats' }),
    defineField({
      name: 'stats',
      title: 'Лічильники',
      type: 'array',
      group: 'stats',
      description: 'Один показник рахує служіння з каталогу. Інші числа введіть вручну. Перетягуйте пункти для зміни порядку.',
      validation: rule => rule.required().custom(items =>
        items?.filter(item => (item as { fromCatalog?: boolean })?.fromCatalog === true).length === 1
          ? true : 'Позначте рівно один показник для автоматичного підрахунку служінь.'),
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'fromCatalog',
              title: 'Автоматично рахувати служіння з каталогу',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'value',
              title: 'Значення',
              type: 'string',
              description: 'Наприклад 19+ або 350+',
              hidden: ({ parent }) => parent?.fromCatalog === true,
              validation: rule => rule.custom((value, { parent }) =>
                (parent as { fromCatalog?: boolean })?.fromCatalog || value?.trim()
                  ? true : 'Введіть значення'),
            }),
            defineField({
              name: 'label',
              title: 'Підпис',
              type: 'string',
              validation: (rule) => rule.required().error("Підпис обов'язковий"),
            }),
          ],
          preview: {
            select: { title: 'value', subtitle: 'label', fromCatalog: 'fromCatalog' },
            prepare({ title, subtitle, fromCatalog }) {
              return { title: fromCatalog ? 'Автоматично з каталогу' : title || '—', subtitle }
            },
          },
        },
      ],
    }),

    // --- FINAL CTA ---
    defineField({
      name: 'ctaDay', title: 'День богослужіння', group: 'finalCta', type: 'string',
      options: { list: Array.from(serviceDays.keys()) },
      initialValue: 'Неділя',
      description: 'Типово неділя. Показуємо першу зустріч цього дня. Час і адресу змінюйте в налаштуваннях сайту. Якщо зустрічі немає, залишається адреса.',
    }),
    guidePhoto('ctaPhoto', 'finalCta', 'Фото біля запрошення'),
    defineField({ name: 'ctaTitle', title: 'Заголовок', type: 'string', group: 'finalCta' }),
    defineField({ name: 'ctaText', title: 'Текст', type: 'text', rows: 2, group: 'finalCta' }),
    defineField({ name: 'ctaPrimaryText', title: 'Кнопка 1 — текст', type: 'string', group: 'finalCta' }),
    guideLink('ctaPrimaryPath', 'finalCta', 'Кнопка 1 — адреса', '/contact'),
    defineField({ name: 'ctaSecondaryText', title: 'Кнопка 2 — текст', type: 'string', group: 'finalCta' }),
    guideLink('ctaSecondaryPath', 'finalCta', 'Кнопка 2 — адреса', '/ministries'),
  ],
  preview: {
    prepare() {
      return { title: 'Сторінка «Про нас»' }
    },
  },
})
