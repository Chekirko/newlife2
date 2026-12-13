import { useLayoutEffect, useRef } from 'react'

// Both media grids render one button per item, in collection order.
export function useBatchFocus(count: number) {
  const grid = useRef<HTMLDivElement>(null)
  const pending = useRef<{ index: number; trigger: HTMLButtonElement } | null>(null)

  function focusNextBatch(trigger: HTMLButtonElement) {
    pending.current = { index: count, trigger }
  }

  useLayoutEffect(() => {
    const request = pending.current
    pending.current = null
    if (!request) return
    // The final batch removes the trigger. Otherwise respect focus moved during loading.
    const { index, trigger } = request
    if (document.activeElement !== trigger && (trigger.isConnected || document.activeElement !== document.body)) return
    grid.current?.querySelectorAll('button')[index]?.focus()
  }, [count])

  return { grid, focusNextBatch }
}
