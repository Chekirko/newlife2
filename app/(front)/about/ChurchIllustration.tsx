// The church façade from the approved «Дім» sketch, with the original wordmark.
export function ChurchIllustration() {
  return (
    <svg aria-hidden="true" className="w-full" viewBox="0 0 400 180" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <pattern id="belief-hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path strokeWidth=".65" d="M0 4 4 0M-1 1 1-1M3 5 5 3" /></pattern>
        <g id="belief-tree">
          <path d="M0 68Q-1 40 1 23M0 52-9 34M1 44 12 32M1 38-5 29" />
          <path fill="white" d="M-4 42Q-10 45-14 39Q-24 39-21 33Q-29 29-24 21Q-27 15-20 12Q-18 3-9 5Q-6-2 4 3Q11-1 15 7Q24 8 22 17Q32 24 23 30Q26 36 15 37Q11 44 4 41Z" />
          <path fill="url(#belief-hatch)" stroke="none" d="M-23 27Q-18 29-15 24Q-10 34-4 28Q4 30 7 22Q9 25 14 22Q23 22 21 14Q30 25 21 31Q25 36 14 36Q10 43 4 40L-6 42Q-12 45-15 38Q-23 39-23 27Z" />
          <path d="M-22 23q1-5 5-4m4-7q1-4 7-4M0 9q6-5 11 1M10 17l3-3M-9 24l3-2m-4 13 4-4m-15-1 3-4m17-6 3-2m-8 18 8-8m-15-10 2-3m18 15 2-2M-4 15l1-1M-11 71h22l10-5H4m-7 0h-14l-5 5h9" />
        </g>
        <g id="belief-window"><path fill="url(#belief-hatch)" d="M0 0h10v24H0Z" /><path d="M5 1v23M0 3h10M-2 25h14" /></g>
      </defs>
      <g strokeWidth=".95" opacity=".74"><path d="m4 117 18-6 11-8 8-2 15-10 11 2 12-10L95 81M307 87l17-6 16 5 14-6 12 7 7 1 16 12 9 1M6 104l8-1 16-10 10-1 13-10 9 1 4-5M336 96l17-5 4 1 12-2 23 16M26 111l13-6 8-1M355 104l8-3 16 4M22 49h52m-34-5h45m-22 10h34m190-18h65m-82 4h41m7-8h14M138 29l5 2q3-4 8-5m-39 11 5 2 7-4m126-18 6 3 9-5" /></g>
      <path fill="white" d="M69 145V57l66-4 21 4 6-7 47-24 74 46 15-5 38 20v56Z" />
      <path fill="url(#belief-hatch)" d="m69 60 82 5-15 19v12H69Zm67 24 34-36v47h-34Zm168-11 32 16v54h-32Z" />
      <path d="m63 56 73-4 17 4M64 57l86 6m-83-3 81 6M70 61v35m68 0V84l25-32 46-23 73 46m-150 8 28-34 49-25 76 47-1 3-75-48-47 25-28 34Zm151-12 16-5 43 20-2 3-40-18-16 5M170 49v47m0 5v44M304 73v70m32-54v54M62 95h108v5H62Zm4-10 102 1m-102 4 102 1M66 84v11m21-11v11m22-11v11m22-11v11m21-11v11m14-11v11" />
      <image href="/images/logo-dark.svg" x="213" y="68" width="70" height="27" />
      <path d="M73 100v45m-6 0h269m-228 3h203m-237 3h185m-238 4h128m13 0h22m14-1h149m-77 5h76m-38 5h65M12 168h73m12-6h21" />
      <g id="belief-doors"><path fill="url(#belief-hatch)" d="M81 109h22v34H81Z" /><path d="M92 115v28m-11-28h22m-13 12v5m4-5v5" /></g>
      <use href="#belief-doors" x="29" />
      <use href="#belief-doors" x="58" />
      <use href="#belief-window" x="189" y="65" />
      <use href="#belief-window" x="189" y="109" />
      <use href="#belief-window" x="275" y="109" />
      <path fill="url(#belief-hatch)" d="M204 41h7v6h-7Zm16 76h11v27h-11Z" />
      <path d="M182 136h32v6h-32Zm2 6v3m28-3v3m30-9h29v6h-29Zm2 6v3m25-3v3M71 104h21m82 3h7m-6 4h4m40-10h14m-11 3h6m43-6h10m7 20h8m-6 3h5m-112-49h-4m-1 4h6m15-20h7m-5-3h9m57 11h8m-16-4h5" />
      <use href="#belief-tree" x="55" y="96" />
      <use href="#belief-tree" x="345" y="96" />
    </svg>
  )
}
