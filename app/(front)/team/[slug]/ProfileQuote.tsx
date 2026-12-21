import type { PortableTextBlock } from '@portabletext/types'
import type { ReactNode } from 'react'

// Published bios often include both the quotation and its source in one span.
// Leave the source, inline marks and any quotes inside the passage intact.
export function formatProfileQuote(block: PortableTextBlock): PortableTextBlock {
  if (block.style !== 'blockquote') return block
  const [first, ...rest] = block.children
  if (first?._type !== 'span' || typeof first.text !== 'string') return block

  const text = first.text.replace(/^(?:«([^«»]+)»|"([^"]+)"|“([^“”]+)”)(?=\s|$)/u, '$1$2$3')
  return text === first.text ? block : { ...block, children: [{ ...first, text }, ...rest] }
}

export function ProfileQuote({ children }: { children?: ReactNode }) {
  return (
    <blockquote className="relative mx-auto my-10 max-w-[696px] pl-[38px] md:pl-[78px] font-alt text-xl md:text-2xl font-medium leading-normal text-gray-900 text-pretty wrap-anywhere">
      <svg aria-hidden="true" className="absolute left-0 top-1.5 w-[29px] md:w-14 text-primary-text" viewBox="0 0 62 48" fill="currentColor">
        <path d="M27 2C14 6 1 18 1 33c0 8 5 13 12 13 7 0 12-5 12-12s-5-11-11-11c-2 0-3 0-4 1C12 16 20 9 28 5Z M60 2C47 6 34 18 34 33c0 8 5 13 12 13 7 0 12-5 12-12s-5-11-11-11c-2 0-3 0-4 1C45 16 53 9 61 5Z" />
      </svg>
      {children}
    </blockquote>
  )
}
