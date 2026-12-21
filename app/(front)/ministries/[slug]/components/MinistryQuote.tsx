import { toPlainText, type PortableTextBlockComponent } from '@portabletext/react'
import type { ReactNode } from 'react'

export const MinistryTextQuote: PortableTextBlockComponent = ({ value, children }) => (
  <MinistryQuote text={toPlainText(value)}>{children}</MinistryQuote>
)

export function MinistryQuote({ children, text, reference }: {
  children?: ReactNode
  text: string | null
  reference?: string | null
}) {
  if (!text?.trim()) return null
  const long = text.trim().length > 125

  return (
    <figure className={`mx-auto my-10 max-w-[610px] wrap-anywhere ${long ? 'text-left' : 'text-center'}`}>
      <svg aria-hidden="true" className="mx-auto mb-3.5 w-[66px] md:w-[76px] text-primary-text" viewBox="0 0 103 50" fill="currentColor">
        <path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" d="M4 44Q27 30 59 24Q78 21 91 11M31 32Q42 26 48 16M54 25Q64 25 74 31M21 36Q29 35 34 38" />
        <path d="M36 30C39 15 49 12 55 5C54 17 48 23 36 30ZM65 23C71 15 81 7 100 6C95 13 82 20 65 23ZM55 25Q74 22 91 36Q72 37 55 25ZM22 36Q39 33 52 45Q37 46 22 36ZM21 36Q21 20 35 14Q34 24 21 36Z" />
        <path opacity=".7" d="M50 26Q57 10 72 4Q66 18 50 26Z" />
        <ellipse cx="51" cy="33" rx="4.5" ry="3.2" transform="rotate(21 51 33)" />
      </svg>
      <blockquote className={`font-alt text-[color:color-mix(in_srgb,var(--color-primary-text)_40%,var(--color-gray-900))] ${
        long ? 'text-xl md:text-2xl leading-normal text-pretty' : 'text-[23px] md:text-[29px] leading-[1.42] text-balance'
      }`}>
        {children ?? text}
      </blockquote>
      {reference?.trim() && (
        <figcaption className="mt-3 text-[15px] leading-normal italic text-gray-700">{reference}</figcaption>
      )}
    </figure>
  )
}
