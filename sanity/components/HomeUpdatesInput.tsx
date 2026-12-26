import { useEffect, useState } from 'react'
import { Stack, Text } from '@sanity/ui'
import { useClient, type ObjectInputProps } from 'sanity'
import { NewsMagazine, ServicePoster } from '../../app/(front)/components/HomeUpdates'
import { CHURCH } from '../../lib/church'
import { serviceSchedule } from '../../lib/service-schedule'
import { apiVersion } from '../env'
import { NEWS_QUERY, SITE_SETTINGS_QUERY } from '../lib/queries'
import type { NEWS_QUERYResult, SITE_SETTINGS_QUERYResult } from '../lib/sanity.types'
import { HomeSectionPreview } from './HomeSectionPreview'

function Preview({ poster, copy }: { poster: boolean; copy: ObjectInputProps['value'] }) {
  const client = useClient({ apiVersion })
  const [data, setData] = useState<SITE_SETTINGS_QUERYResult | NEWS_QUERYResult>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    client.fetch<SITE_SETTINGS_QUERYResult | NEWS_QUERYResult>(
      poster ? SITE_SETTINGS_QUERY : NEWS_QUERY, {}, { perspective: 'published' },
    ).then(result => { if (active) setData(result) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [client, poster])

  if (failed) return <Text size={1}>Не вдалося завантажити дані. Закрийте й відкрийте перегляд.</Text>
  if (data === undefined) return <Text size={1}>Завантаження…</Text>
  if (Array.isArray(data)) {
    return data.length
      ? <div inert><NewsMagazine news={data} copy={copy} /></div>
      : <Text size={1}>Без опублікованих новин блок приховано.</Text>
  }
  const address = {
    city: data?.address?.city?.trim() || CHURCH.address.city,
    street: data?.address?.street?.trim() || CHURCH.address.street,
  }
  return <div inert><ServicePoster services={serviceSchedule(data?.services).services} address={address} copy={copy} /></div>
}

function UpdatesInput({ input, poster }: { input: ObjectInputProps; poster: boolean }) {
  return (
    <Stack space={3}>
      {input.renderDefault(input)}
      <Text size={1}>Перегляд поєднує ваші підписи з опублікованими даними. Посилання вимкнено.</Text>
      <HomeSectionPreview>
        {() => <Preview poster={poster} copy={input.value} />}
      </HomeSectionPreview>
    </Stack>
  )
}

export function PosterInput(props: ObjectInputProps) {
  return <UpdatesInput input={props} poster />
}

export function MagazineInput(props: ObjectInputProps) {
  return <UpdatesInput input={props} poster={false} />
}
