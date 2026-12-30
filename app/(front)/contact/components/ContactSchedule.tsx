'use client'

import { useSyncExternalStore } from 'react'
import { nextServiceIndex } from '@/lib/service-schedule'
import type { SiteSettings } from '@/lib/site-settings'

function subscribeToMinute(refresh: () => void) {
  function tick() {
    refresh()
    timer = schedule()
  }
  const schedule = () => window.setTimeout(tick, 60_000 - Date.now() % 60_000)
  let timer = schedule()
  document.addEventListener('visibilitychange', refresh)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
  }
}

export function ContactSchedule({ services }: { services: SiteSettings['services'] }) {
  // Cache the full timetable in HTML, but never a time-sensitive highlight.
  const next = useSyncExternalStore(subscribeToMinute, () => nextServiceIndex(services, new Date()), () => -1)

  return (
    <div>
      <h3 className="card-title mb-2.5">Розклад богослужінь</h3>
      <ul className="grid gap-1">
        {services.map(({ day, time }, index) => (
          <li
            key={index}
            className={`flex items-baseline gap-2 max-[360px]:gap-1 ${index === next ? 'font-semibold text-primary-text' : ''}`}
          >
            {day}
            {index === next && <span className="text-[.875rem] font-medium">Найближче</span>}
            <time className="ml-auto font-numeric font-medium tabular-nums">{time}</time>
          </li>
        ))}
      </ul>
    </div>
  )
}
