export function BeliefSymbol({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true" width="42" height="42" viewBox="0 0 64 64"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}
