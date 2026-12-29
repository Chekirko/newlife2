'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import type { SanityMinistryLink } from '@/sanity/lib/types'

export function MinistryDirectory({ items }: { items: SanityMinistryLink[] }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <nav className="container-larexa ministry-directory" aria-label="Інші служіння"
      onKeyDown={event => {
        if (event.key === 'Escape' && open && toggle.current?.offsetWidth) {
          setOpen(false)
          toggle.current.focus()
        }
      }}>
      <h2 className="card-title">
        <span className="sidebar-title">Інші служіння</span>
        <button className="sidebar-title" type="button" ref={toggle}
          aria-expanded={open} aria-controls="ministry-links" onClick={() => setOpen(!open)}>
          Інші служіння
        </button>
      </h2>
      <ul id="ministry-links">
        {items.map(item => (
          <li key={item._id}>
            <Link href={`/ministries/${item.slug}`}>{item.title}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
