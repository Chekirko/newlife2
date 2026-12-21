import { defineArrayMember, defineField, defineType } from 'sanity'
import { GalleryInput } from '../components/GalleryInput'
import { initialHistory, isHistoryYear } from '../../lib/history-data'

export const historyPageType = defineType({
  name: 'historyPage',
  title: 'Сторінка «Історія»',
  type: 'document',
  initialValue: {
    events: initialHistory.map(({ year, title, description }) => ({
      _type: 'historyEntry', year, title, description,
    })),
  },
  fields: [
    defineField({
      name: 'events',
      title: 'Події літопису',
      type: 'array',
      description: 'На сайті спочатку показано «Сьогодні», потім роки від новіших до старших. Події одного року можна впорядкувати перетягуванням.',
      validation: rule => rule.required().min(1).error('Додайте хоча б одну подію'),
      of: [
        defineArrayMember({
          name: 'historyEntry',
          type: 'object',
          title: 'Подія літопису',
          fields: [
            defineField({
              name: 'year',
              title: 'Рік',
              type: 'string',
              description: 'Чотири цифри, наприклад 2019, або слово «Сьогодні».',
              validation: rule => rule.required().custom(value =>
                !value || isHistoryYear(value.trim()) || 'Вкажіть рік або «Сьогодні»'),
            }),
            defineField({
              name: 'title',
              title: 'Заголовок',
              type: 'string',
              validation: rule => rule.required().regex(/\S/).error('Введіть заголовок'),
            }),
            defineField({
              name: 'description',
              title: 'Опис',
              type: 'text',
              rows: 5,
              validation: rule => rule.required().regex(/\S/).error('Додайте опис події'),
            }),
            defineField({
              name: 'photos',
              title: 'Фотографії',
              type: 'array',
              options: { layout: 'grid' },
              components: { input: GalleryInput },
              description: 'До 10 фото. Перше відкривається разом з подією. Перетягніть фото, щоб змінити порядок.',
              validation: rule => rule.max(10).error('До однієї події можна додати до 10 фото'),
              of: [
                defineArrayMember({
                  type: 'image',
                  validation: rule => rule.required().assetRequired().error('Завантажте фото або видаліть порожній елемент'),
                  fields: [
                    defineField({ name: 'caption', type: 'string', title: 'Підпис під фото' }),
                    defineField({ name: 'alt', type: 'string', title: 'Опис фото для читача екрана' }),
                  ],
                }),
              ],
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'year', media: 'photos.0' },
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Сторінка «Історія»' }) },
})
