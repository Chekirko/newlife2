import { defineType, defineField } from 'sanity'

// Singleton — editable hero (header) background images for section pages.
export const pageHeroesType = defineType({
  name: 'pageHeroes',
  title: 'Заголовки сторінок (Hero)',
  type: 'document',
  icon: () => '🖼️',
  fields: [
    defineField({
      name: 'newsHero',
      title: 'Hero — Новини',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Новини»',
    }),
    defineField({
      name: 'eventsHero',
      title: 'Hero — Події',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Події»',
    }),
    defineField({
      name: 'ministriesHero',
      title: 'Hero — Служіння',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Служіння»',
    }),
    defineField({
      name: 'teamHero',
      title: 'Hero — Команда',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Команда»',
    }),
    defineField({
      name: 'historyHero',
      title: 'Hero — Історія',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Історія»',
    }),
    defineField({
      name: 'contactHero',
      title: 'Hero — Контакти',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Контакти»',
    }),
    defineField({
      name: 'aboutHero',
      title: 'Hero — Про нас',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Про нас»',
    }),
    defineField({
      name: 'mediaHero',
      title: 'Hero — Медіа',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінок «Медіа» і «Фото»',
    }),
    defineField({
      name: 'privacyHero',
      hidden: true, // Preserve existing data from the former privacy banner.
      title: 'Hero — Політика конфіденційності',
      type: 'image',
      options: { hotspot: true },
      description: 'Фонове фото у шапці сторінки «Політика конфіденційності»',
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Заголовки сторінок (Hero)' }),
  },
})
