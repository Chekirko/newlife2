import { useEffect, useRef, useState } from 'react'
import { Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { set, useClient, type BlockDecoratorProps, type ObjectInputProps } from 'sanity'
import { defineQuery } from 'next-sanity'
import { apiVersion } from '../env'
import { initialLetter, type LetterProfile, type PastorLetter } from '../../lib/pastor-letter'
import { PastorGreeting } from '../../app/(front)/components/PastorGreeting'

export function AccentIcon() {
  return <i style={{ fontFamily: 'var(--font-alt)' }}>А</i>
}

export function Accent({ children }: BlockDecoratorProps) {
  return <em style={{ color: 'var(--color-primary-text)', fontFamily: 'var(--font-alt)', fontWeight: 600 }}>{children}</em>
}

// Resolve the current draft selection without publishing the homepage.
const LETTER_PREVIEW_QUERY = defineQuery(`
  *[_type == "teamMember" && (
    ($senior && title == "Старший пастор" && !("honorary" in category)) ||
    (!$senior && _id == $id)
  )] | order(order asc, _id asc)[0] {
    name, title, "slug": slug.current,
    "photo": select(defined(photo.asset->_id) => photo)
  }
`)

const formats = [
  { label: 'Телефон', width: 390 },
  { label: 'Планшет', width: 820 },
  { label: 'Комп’ютер', width: 1366 },
]

function Preview({ letter }: { letter: PastorLetter }) {
  const client = useClient({ apiVersion })
  const [width, setWidth] = useState(390)
  const [available, setAvailable] = useState(390)
  const container = useRef<HTMLDivElement>(null)
  const [result, setResult] = useState<{ key: string; profile: LetterProfile; failed?: boolean }>()
  const senior = !letter.authorMode || letter.authorMode === 'senior'
  const id = senior || letter.authorMode === 'none' ? null : letter.member?._ref
  const key = senior ? 'auto' : `member:${id ?? ''}`
  const current = result?.key === key ? result : null

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width))
    if (container.current) observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    if (senior || id) {
      client.fetch<LetterProfile>(LETTER_PREVIEW_QUERY, { senior, id: id ?? null }, { perspective: 'published' })
        .then(profile => { if (active) setResult({ key, profile }) })
        .catch(() => { if (active) setResult({ key, profile: null, failed: true }) })
    }
    return () => { active = false }
  }, [client, senior, id, key])

  return (
    <Stack space={3}>
      <Flex gap={2} wrap="wrap">
        {formats.map(format => (
          <Button key={format.width} text={format.label} mode="ghost" fontSize={1}
            selected={width === format.width} aria-pressed={width === format.width}
            onClick={() => setWidth(format.width)} />
        ))}
      </Flex>
      {current?.failed && <Text size={1}>Не вдалося завантажити профіль для перегляду.</Text>}
      <div ref={container} style={{ overflow: 'auto', maxHeight: '55vh' }}>
        <div style={{ width, zoom: Math.min(1, available / width), margin: 'auto' }}>
          <PastorGreeting letter={letter} profile={current?.profile ?? null} preview />
        </div>
      </div>
    </Stack>
  )
}

export function PastorLetterInput(props: ObjectInputProps) {
  const [preview, setPreview] = useState(false)
  const letter: PastorLetter = props.value ?? initialLetter

  function restore() {
    if (props.value && !window.confirm('Замінити текст, підпис і налаштування фото початковим листом?')) return
    props.onChange(set(initialLetter))
  }

  return (
    <Stack space={4}>
      <Card padding={3} radius={2} border>
        <Stack space={3}>
          {!props.value && <Text size={1}>На сайті діє початковий лист. Додайте його в чернетку, щоб почати редагування.</Text>}
          <Flex gap={2} wrap="wrap">
            <Button text={preview ? 'Закрити перегляд' : 'Переглянути лист'} aria-expanded={preview}
              onClick={() => setPreview(!preview)} mode="ghost" />
            <Button text={props.value ? 'Відновити початковий лист' : 'Додати лист до чернетки'}
              disabled={props.readOnly} onClick={restore} mode={props.value ? 'bleed' : 'default'} />
          </Flex>
          {preview && (letter.visible === false
            ? <Text size={1}>Вітання приховано.</Text>
            : <Preview letter={letter} />)}
        </Stack>
      </Card>
      {props.value && props.renderDefault(props)}
    </Stack>
  )
}
