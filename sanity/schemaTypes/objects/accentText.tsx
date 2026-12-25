import { defineArrayMember, type BlockDecoratorProps } from 'sanity'

function AccentIcon() {
  return <i style={{ fontFamily: 'var(--font-alt)' }}>А</i>
}

function Accent({ children }: BlockDecoratorProps) {
  return <em style={{ color: 'var(--color-primary-text)', fontFamily: 'var(--font-alt)', fontWeight: 600 }}>{children}</em>
}

export const accentText = [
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
