import { ChurchIllustration } from '../about/ChurchIllustration'

export function Panorama() {
  return (
    <svg className="mt-9 w-full text-primary-text" viewBox="0 0 1200 220" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.25">
      <defs>
        <symbol id="history-facade" viewBox="0 0 400 180">
          <ChurchIllustration />
        </symbol>
        <g id="history-pine">
          <path d="M0 0v87M0 1l-7 16 6-3-10 17 6-2-11 16 9-2-13 18 13-5-16 19 23-6 22 5-15-18 12 4L7 41l8 3L5 28l6 2L1 13l6 3Z" fill="white" />
          <path d="M0 2l1 67 21 5-15-18 12 4L7 41l8 3L5 28l6 2L1 13l6 3Z" fill="url(#belief-hatch)" />
          <path d="M-10 39l9-9m-12 22 11-10m-14 25 13-11m5-21 7 6m-7 7 12 9m-12 1 9 9" />
        </g>
        <g id="history-house">
          <path d="M3 52V23L26 3h48l17 22v27Z" fill="white" />
          <path d="M26 3h49l20 22H46Z" fill="url(#belief-hatch)" />
          <path d="M0 25 26 1l21 23v28m6-47V-6h7V5M1 52h94M18 52V33h10v19M21 20v-5h5v5Zm33 12h8v11h-8Zm17 0h8v11h-8Z" />
          <path d="M53 35h9m9 0h8m-21-3v11m17-11v11M1 28l24-21 18 17m8 4h39M6 48h7m17-17h6" />
        </g>
        <g id="history-rig">
          <path fill="white" d="M0 109 20 0h7l22 109h-6L24 17 6 109Z" />
          <path d="M10 59h26M7 80h34M13 37h21M2 105l35-25-23-21 16-22-9-15m25 83L12 80l22-21-17-22 9-15M17 4h13M23-8v8M-6 110h66" />
        </g>
      </defs>
      <g>
      <g opacity=".56">
        <path d="M0 102 36 82 62 78 84 60 94 62 132 39l24 7 15-3 28 16 16 4 31 14 38-4 53-22 23-2 29-16 9 1 18-9 48 20 22 4 24 17 32 3 37 24 16-3 22 12 67-25 33 1 37-15 24 5 50-21 21 1 20 16 55 9 47 23 54-17 71 12 23-4 43 20 30 5" />
        <path d="M8 108 88 69l6 2 35-25m7 4 19 4m-61 26 37-21m-11 14 30-14m70 17 13 4m56 4 58-24 15-2 26-15 11-1 19-13m-69 48 63-34m-33 25 19-10m-14 17 14-7m14-20 6-8 18 7m8 7 43 8 17 13m-68-14 48 9m216 18 26-2 26-12 30 3 49-25 15 2m-82 34 64-26m-36 25 20-7" />
        <path d="M24 34h63m-31-6h47m56-9h31m-16 5h43m275 12h79m-43-7h87m-56 13h30m154-22h52m-37-6h61M1106 30h80m-92 6h49" />
      </g>
      <path d="M0 142q62-51 128-48t112 12q90 25 176-7t155 9q35 23 102-5t125-3q68 23 150 3t137-9l115 42v40H0Z" fill="url(#belief-hatch)" opacity=".42" />
      <path d="M0 150q95-50 194-24t145 5q63-20 143 10t131-1q75-39 190-15l94 18 303 5v42H0Z" fill="white" />
      <path d="M30 158q72-51 171-22m-38 9q99 17 175-4m4 7q58-26 112-7m144 19q141-59 221-24m-112-1 21-4 49 4m-7 6 19 4" />
      <g transform="translate(289 67) scale(.84)"><use href="#history-rig" /></g>
      <use href="#history-rig" transform="translate(245 93) scale(.56)" />
      <use href="#history-pine" transform="translate(75 89) scale(.93)" /><use href="#history-pine" transform="translate(48 124) scale(.64)" />
      <use href="#history-house" transform="translate(136 122) scale(.82)" /><use href="#history-house" x="90" y="133" />
      <use href="#belief-tree" x="202" y="121" /><use href="#belief-tree" transform="translate(242 139) scale(.63)" />
      <use href="#history-house" transform="translate(343 129) scale(.68)" /><use href="#history-house" transform="translate(417 144) scale(.56)" />
      <use href="#history-pine" transform="translate(413 110) scale(.75)" /><use href="#history-pine" transform="translate(384 134) scale(.6)" />
      <use href="#belief-tree" x="478" y="112" />
      <use href="#history-house" transform="translate(704 119) scale(.84)" /><use href="#history-house" transform="translate(659 142) scale(.67)" />
      <use href="#history-pine" transform="translate(778 71) scale(1.24)" /><use href="#history-pine" transform="translate(807 105) scale(.86)" />
      <use href="#belief-tree" x="622" y="112" /><use href="#belief-tree" transform="translate(591 129) scale(.68)" />
      <use href="#history-facade" x="815" y="22" width="395" height="180" />
      <path d="M0 184h73m-32 5h87m14 3h49m-133 6h50m156-17h93m-66 6h110m-9-7h53m-246 20h108m-85-5h63m17 7h17m28-9h61m142-11h158m-131 5h37m57 6h110m-53-5h114m-82 10h69m277-14h50m-36 6h28" />
      <path d="M343 167q115 9 181-6t132 2q17 6-91 18t-51 38m-130-48q98 12 157-4t100-4m-112 54q-52-13 49-26l65-9m-86 27q-8-7 54-13m-126-7h33m-50 5h26m110 17h33m-14-5h58" />
      <path d="M224 29q7 0 12 6 1-7 10-10m15 21q5 0 8 4 5-7 10-6m309 19q7 0 10 4 4-7 11-6m22-20q6 0 11 5 1-6 9-9m9-13q7 0 9 4 4-6 10-7" />
      </g>
    </svg>
  )
}
