import { useEffect, useRef, useState } from 'react'
import { Button, Flex, Stack, Text } from '@sanity/ui'
import type { ArrayOfObjectsInputProps } from 'sanity'
import { CommunityLife } from '../../app/(front)/components/CommunityLife'

export function CommunityLifeInput(props: ArrayOfObjectsInputProps) {
  const [width, setWidth] = useState(0)
  const [available, setAvailable] = useState(390)
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!container.current) return
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      <Flex gap={2} wrap="wrap">
        {([['Телефон', 390], ['Планшет', 820], ['Комп’ютер', 1366]] as const).map(([label, size]) => (
          <Button key={size} type="button" text={label} mode="ghost" fontSize={1}
            selected={width === size} aria-pressed={width === size}
            onClick={() => setWidth(width === size ? 0 : size)} />
        ))}
      </Flex>
      <div ref={container} style={{ overflow: 'auto', maxHeight: '55vh' }}>
        {width > 0 && (
          <div style={{ width, zoom: Math.min(1, available / width), margin: 'auto' }}>
            <CommunityLife blocks={props.value ?? []} previewWidth={width} />
          </div>
        )}
      </div>
      <Text size={1}>Оберіть формат для перегляду. На сайті видно лише заповнені заголовки з описами.</Text>
    </Stack>
  )
}
