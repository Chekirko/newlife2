import { Button, Card, Stack, Text } from '@sanity/ui'
import { set, type ObjectInputProps } from 'sanity'
import { initialVision, type Vision } from '../../lib/our-vision'
import { OurVision } from '../../app/(front)/components/OurVision'
import { HomeSectionPreview } from './HomeSectionPreview'

export function OurVisionInput(props: ObjectInputProps) {
  const vision: Vision = props.value ?? initialVision
  function restore() {
    if (props.value && !window.confirm('Відновити початкові тексти, фото та посилання секції «Хто ми»?')) return
    props.onChange(set(initialVision))
  }

  return (
    <Stack space={4}>
      <Card padding={3} radius={2} border>
        <Stack space={3}>
          <Text size={1}>
            {props.value
              ? 'У заголовку, вступі та місії виділіть слова й натисніть «А» для зеленого акценту. Повторне натискання знімає акцент.'
              : 'На сайті діє початковий варіант «Хто ми». Додайте його до чернетки для редагування.'}
          </Text>
          <Button type="button" text={props.value ? 'Відновити початковий варіант' : 'Додати «Хто ми» до чернетки'}
            disabled={props.readOnly} onClick={restore} mode={props.value ? 'bleed' : 'default'} />
          {vision.visible === false
            ? <Text size={1}>Секцію приховано.</Text>
            : <HomeSectionPreview>
                {width => <OurVision vision={vision} previewWidth={width} />}
              </HomeSectionPreview>}
        </Stack>
      </Card>
      {props.value && props.renderDefault(props)}
    </Stack>
  )
}
