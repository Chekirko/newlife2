import { Stack, Text } from '@sanity/ui'
import { HomeSectionPreview } from './HomeSectionPreview'
import type { ArrayOfObjectsInputProps } from 'sanity'
import { CommunityLife } from '../../app/(front)/components/CommunityLife'

export function CommunityLifeInput(props: ArrayOfObjectsInputProps) {
  return (
    <Stack space={3}>
      {props.renderDefault(props)}
      <HomeSectionPreview>
        {width => <CommunityLife blocks={props.value ?? []} previewWidth={width} />}
      </HomeSectionPreview>
      <Text size={1}>Оберіть формат для перегляду. На сайті видно лише заповнені заголовки з описами.</Text>
    </Stack>
  )
}
