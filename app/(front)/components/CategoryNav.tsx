'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { visibleCategories } from '../news/category-list'

export interface Category {
  name: string
  label?: string
  count: number
}

interface Props {
  categories: Category[]
  activeCategory: string
  onSelect?: (name: string) => void
}

export function CategoryNav({ categories, activeCategory, onSelect }: Props) {
  const heading = onSelect ? 'Рубрики відео' : 'Категорії новин'
  const Heading = onSelect ? 'p' : 'h2'
  const nav = useRef<HTMLElement>(null)
  const measure = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ start: number; left: number } | null>(null)
  const more = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDialogElement>(null)
  const [visible, setVisible] = useState<boolean[]>([])
  const [open, setOpen] = useState(false)
  const active = categories.findIndex(item => item.name === activeCategory)

  useLayoutEffect(() => {
    const row = nav.current
    const ruler = measure.current
    if (!row || !ruler) return

    const resize = () => {
      const mobile = window.matchMedia('(width < 700px)').matches
      const widths = Array.from(ruler.children, el => el.getBoundingClientRect().width)
      const button = widths.pop()!
      const gap = parseFloat(getComputedStyle(ruler).columnGap)
      setVisible(mobile ? [] : visibleCategories(widths, row.clientWidth - 1, gap, button, active))
      setOpen(false)
      if (!mobile) sheet.current?.close()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(row, { box: 'border-box' })
    observer.observe(ruler)
    resize()
    return () => observer.disconnect()
  }, [active, categories])

  useLayoutEffect(() => {
    const row = track.current
    const selected = row?.querySelector<HTMLElement>('[aria-current], [aria-pressed=true]')
    if (row && selected) {
      row.scrollLeft = selected.offsetLeft + (selected.offsetWidth - row.clientWidth) / 2
    }
  }, [active, visible])

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function closeMenus() {
    if (open) more.current?.focus()
    setOpen(false)
    sheet.current?.close()
  }

  function option({ name, label, count }: Category, inList = false) {
    const selected = name === activeCategory
    const className = inList ? 'news-option' : 'news-tab'
    const content = (
      <>
        {label ?? (name || 'Усі новини')}
        {inList && (
          <>
            {selected && <i className="fas fa-check ml-auto" aria-hidden="true" />}
            <span className="text-gray-600 text-sm tabular-nums">{count}</span>
          </>
        )}
      </>
    )
    if (onSelect) {
      return (
        <button type="button" key={name} className={className} aria-pressed={selected}
          onClick={() => { closeMenus(); onSelect(name) }}>
          {content}
        </button>
      )
    }
    return (
      <Link
        key={name}
        className={className}
        href={name ? `/news?category=${encodeURIComponent(name)}` : '/news'}
        aria-current={name === activeCategory ? 'page' : undefined}
        prefetch={false}
        scroll={false}
        onClick={closeMenus}
      >
        {content}
      </Link>
    )
  }

  const hidden = categories.filter((_, i) => visible[i] === false)
  const label = <>Ще <i className="fas fa-chevron-down text-xs" aria-hidden="true" /></>

  return (
    <nav
      className="news-categories"
      aria-label={heading}
      ref={nav}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) closeMenus()
      }}
    >
      <div className="absolute inset-x-0 h-0 overflow-hidden invisible" aria-hidden="true">
        <div ref={measure} className="news-ruler">
          {categories.map(({ name, label }) => (
            <span key={name} className="news-tab" aria-current={name === activeCategory ? 'page' : undefined}>
              {label ?? (name || 'Усі новини')}
            </span>
          ))}
          <span className="news-more">{label}</span>
        </div>
      </div>
      <div
        ref={track}
        className="news-track"
        onDragStart={event => event.preventDefault()}
        onPointerDown={event => {
          const row = event.currentTarget
          if (event.pointerType === 'mouse' && event.button === 0 && row.scrollWidth > row.clientWidth) {
            drag.current = { start: event.clientX, left: row.scrollLeft }
          }
        }}
        onPointerMove={event => {
          if (!drag.current || !event.buttons) return
          const distance = event.clientX - drag.current.start
          if (Math.abs(distance) > 5) {
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.scrollLeft = drag.current.left - distance
          }
        }}
        onPointerUp={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
      >
        {categories.map((item, i) => visible[i] !== false && option(item))}
      </div>
      {hidden.length > 0 && (
        <div className="news-overflow">
          <button type="button" className="news-more" ref={more} aria-expanded={open}
            aria-controls="news-other" onClick={() => setOpen(!open)}>
            {label}
          </button>
          <div className="news-menu" id="news-other" hidden={!open}>
            {hidden.map(item => option(item, true))}
          </div>
        </div>
      )}
      <button
        type="button"
        className="news-all"
        aria-label="Усі категорії"
        aria-haspopup="dialog"
        onClick={() => {
          sheet.current?.showModal()
          sheet.current?.querySelector('[aria-current], [aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })
        }}
      >
        <i className="fas fa-list" aria-hidden="true" />
      </button>
      <dialog
        ref={sheet}
        className="news-sheet"
        aria-labelledby="news-sheet-title"
        onClick={event => {
          if (event.target === event.currentTarget && event.clientY < event.currentTarget.getBoundingClientRect().top) closeMenus()
        }}
      >
        <div className="flex items-center justify-between pb-2">
          <Heading className="subheading" id="news-sheet-title">{heading}</Heading>
          <button type="button" aria-label="Закрити" className="size-11" onClick={closeMenus}>
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </div>
        <div className="news-options">{categories.map(item => option(item, true))}</div>
      </dialog>
    </nav>
  )
}
