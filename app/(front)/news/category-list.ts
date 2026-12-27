export interface NewsCategory {
  name: string
  count: number
}

interface Archive {
  categories: (string | null)[]
  priority?: string[] | null
}

export function categoryList({ categories, priority }: Archive): NewsCategory[] {
  const counts = new Map<string, number>()
  for (const name of categories) {
    if (name?.trim()) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const alphabetical = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, 'uk'))
  const order = new Set([...(priority ?? []).map(name => name.trim()), ...alphabetical])
  return [
    { name: '', count: categories.length },
    ...Array.from(order).filter(name => counts.has(name)).map(name => ({ name, count: counts.get(name)! })),
  ]
}

/** Reserve the reset link and the selected category before filling the row in editorial order. */
export function visibleCategories(widths: number[], width: number, gap: number, more: number, active: number) {
  const used = widths.reduce((sum, item) => sum + item, 0) + (widths.length - 1) * gap
  if (used <= width) return widths.map(() => true)

  let space = width - more - gap - widths[0]
  if (active > 0) space -= gap + widths[active]
  return widths.map((item, i) => {
    if (i === 0 || i === active) return true
    space -= item + gap
    return space >= 0
  })
}
