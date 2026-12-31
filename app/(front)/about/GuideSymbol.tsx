// Preserve the existing Studio values, including custom Font Awesome icons.
const paths = new Map([
  ['fas fa-handshake', 'M4 32V14L22 3l18 11v18H29M15 32H4M15 39V17h14v22M15 17l10 3v22l-10-3M21 30v1M22 8v5M20 10h4'],
  ['fas fa-music', 'M22 13Q14 7 3 9v25q11-2 19 4 8-6 19-4V9q-11-2-19 4v25M8 15q5-1 10 2M8 21q5-1 10 2M8 27q5-1 10 2M32 15v12M28 19h8'],
  ['fas fa-child', 'M6 22a16 16 0 0 1 32 0c6-1 6 9-1 8-6 13-24 13-30 0-7 1-7-9-1-8ZM22 6q-6 8 2 9 5 0 3-4M15 22v2M29 22v2M17 30q5 5 10 0'],
  ['fas fa-shirt', 'M15 6Q22 17 29 6l12 7-5 10-5-3v19H13V20l-5 3-5-10ZM15 6q0 10 7 10t7-10M14 35h16'],
  ['fas fa-location-dot', 'M22 40Q7 25 7 17a15 15 0 1 1 30 0q0 8-15 23ZM22 11a6 6 0 1 0 0 12 6 6 0 1 0 0-12ZM12 38q-9 4 10 4t10-4'],
])

export function GuideSymbol({ icon }: { icon: string }) {
  const path = paths.get(icon)
  return (
    <span className="guide-symbol" aria-hidden="true">
      {path ? (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={path} />
        </svg>
      ) : <i className={icon} />}
    </span>
  )
}
