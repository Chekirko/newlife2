export function Leaf() {
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <defs>
        <g id="history-leaf" strokeWidth="1.2">
          <path d="M0 0Q-10-19 30-41Q31-8 0 0Z" fill="var(--color-primary)" fillOpacity=".15" />
          <path d="M-3 6Q1-5 24-34M5-9 5-18M11-17l2-9M16-23l3-7M6-10l12-3M12-18l11-4M19-27l6-3" />
        </g>
      </defs>
    </svg>
  )
}

// Only the connecting stem stretches when the description or the mobile album opens.
export function HistoryBranch({ index }: { index: number }) {
  const first = index === 0
  return (
    <div className="vine" aria-hidden="true">
      <svg className="sprout" viewBox="0 0 100 90" preserveAspectRatio="none">
        <path d={(first ? 'M56 15Q43 27 50 45' : 'M50 0C50 15 44 26 50 45') + 'C56 65 50 75 50 90'} />
        {first && <use href="#history-leaf" transform="translate(55 16) rotate(-15) scale(.57)" />}
        <path d="M50 46Q40 35 30 33M50 46Q58 32 71 28" />
        <use href="#history-leaf" transform="translate(34 35) scale(-.76 .76) rotate(10)" />
        <use href="#history-leaf" transform="translate(66 30) rotate(13) scale(.79)" />
        <use href="#history-leaf" transform="translate(54 41) rotate(54) scale(.56)" />
        {index % 4 < 2 ? (
          <g>
            <path d="M50 57Q30 46 24 54M50 61Q34 58 30 66" />
            <g fill="currentColor"><circle cx="23" cy="54" r="3" /><circle cx="30" cy="66" r="3.5" /><circle cx="16" cy="63" r="2" /></g>
          </g>
        ) : <use href="#history-leaf" transform="translate(50 61) rotate(57) scale(.63)" />}
      </svg>
      <svg className="stem" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M50 0C50 22 34 28 50 50S50 85 50 100" />
      </svg>
      <svg className="shoot" viewBox="0 0 100 70" preserveAspectRatio="none">
        <path d="M50 35Q41 25 32 24M50 35Q65 30 68 23" />
        <use href="#history-leaf" transform="translate(35 25) scale(-.7 .7) rotate(19)" />
        <use href="#history-leaf" transform="translate(64 27) rotate(15) scale(.7)" />
      </svg>
    </div>
  )
}
