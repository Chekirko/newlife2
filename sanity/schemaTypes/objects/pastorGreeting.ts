import { defineArrayMember, defineField } from 'sanity'
import { Accent, AccentIcon, PastorLetterInput } from '../../components/PastorLetterInput'
import { initialLetter } from '../../../lib/pastor-letter'

const text = [
  defineArrayMember({
    type: 'block',
    styles: [{ title: 'Текст', value: 'normal' }],
    lists: [],
    marks: {
      decorators: [{ title: 'Акцент', value: 'accent', icon: AccentIcon, component: Accent }],
      annotations: [],
    },
  }),
]

export const pastorGreeting = defineField({
  type: 'object',
  name: 'pastorGreeting',
  title: 'Лист пастора',
  group: 'pastorGreeting',
  initialValue: initialLetter,
  components: { input: PastorLetterInput },
  fields: [
    defineField({ name: 'visible', title: 'Показувати вітання', type: 'boolean' }),
    defineField({ name: 'preTitle', title: 'Надзаголовок', type: 'string' }),
    defineField({
      name: 'heading', title: 'Заголовок', type: 'array', of: text,
      description: 'Виділіть слова й натисніть «А» (Акцент). Повторне натискання знімає виділення.',
      validation: rule => rule.max(1).error('Використайте один абзац для заголовка'),
    }),
    defineField({ name: 'intro', title: 'Вступ', type: 'array', of: text }),
    defineField({ name: 'body', title: 'Текст листа', type: 'array', of: text }),
    defineField({
      name: 'authorMode', title: 'Підпис', type: 'string',
      options: { list: [
        { title: 'Старший пастор автоматично', value: 'senior' },
        { title: 'Вибрати з команди', value: 'member' },
        { title: 'Ввести ім’я та сан для цього листа', value: 'custom' },
        { title: 'Без підпису', value: 'none' },
      ] },
      validation: rule => rule.required(),
    }),
    defineField({
      name: 'member', title: 'Профіль служителя', type: 'reference', weak: true,
      to: [{ type: 'teamMember' }],
      description: 'Для власного підпису це необов’язкове посилання. Фото для нього задайте окремо.',
      hidden: ({ parent }) => !['member', 'custom'].includes(parent?.authorMode),
    }),
    defineField({
      name: 'author', title: 'Ім’я', type: 'string',
      hidden: ({ parent }) => parent?.authorMode !== 'custom',
    }),
    defineField({
      name: 'role', title: 'Сан', type: 'string',
      hidden: ({ parent }) => parent?.authorMode !== 'custom',
    }),
    defineField({
      name: 'linkProfile', title: 'Додати посилання на сторінку служителя', type: 'boolean',
      hidden: ({ parent }) => parent?.authorMode === 'none',
    }),
    defineField({ name: 'showPhoto', title: 'Показувати фото', type: 'boolean' }),
    defineField({
      name: 'photo', title: 'Окреме фото для листа', type: 'image',
      description: 'Замінює портрет лише в листі. Очистіть це поле, щоб повернути фото з профілю.',
      options: { hotspot: true },
      hidden: ({ parent }) => parent?.showPhoto === false,
    }),
  ],
})
