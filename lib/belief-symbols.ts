// Published items predate iconKey. Their Sanity _key stays with the item on reorder.
const branch = {
  value: 'branch',
  title: 'Оливкова гілка',
  path: 'M7 58Q27 44 47 16M42 22Q43 10 57 5Q55 18 42 22ZM34 32Q29 21 36 9Q42 20 34 32ZM25 42Q16 33 20 18Q29 26 25 42ZM16 51Q5 45 6 32Q16 38 16 51ZM37 29Q49 22 60 26Q49 35 37 29ZM28 39Q42 34 53 41Q39 46 28 39ZM18 49Q29 45 42 54Q28 58 18 49Z',
} as const

export const beliefSymbols = [
  {
    value: 'book', title: 'Відкрита Біблія', legacyKey: 'belief-0',
    path: 'M32 20Q21 11 6 14L5 45Q20 42 32 51Q44 42 59 45L58 14Q42 11 32 20V50M4 18 2 49Q21 47 30 54H34Q45 48 62 49L60 19M11 19Q19 18 26 23M11 24Q19 23 26 28M11 29Q19 28 25 33M11 34Q19 33 22 37M38 23Q46 18 53 19M38 28Q46 23 53 24M45 32V52L49 49 53 51V30Z',
  },
  {
    value: 'trinity', title: 'Трійця', legacyKey: 'belief-1',
    path: 'M32 6C12 20 12 48 32 48S52 20 32 6ZM6 51C8 26 35 11 45 28S28 61 6 51ZM58 51C56 26 29 11 19 28S36 61 58 51ZM32 2V0M9 14 5 11M55 14 59 11M32 59V63',
  },
  {
    value: 'cross', title: 'Хрест', legacyKey: 'belief-2',
    path: 'M28 46V24H15V18H28V5H35V18H48V24H35V46M4 57Q24 34 60 55M13 58Q32 42 56 57M25 59Q38 52 47 59M12 6l8 7m1-9 2 6M6 16l5 2m40-13-8 8m-1-10-2 7m16 6-5 2M11 36l9-6m-2 11 5-8m28 3-9-6m2 11-5-8',
  },
  {
    value: 'dove', title: 'Голуб', legacyKey: 'belief-3',
    path: 'M4 50Q13 44 20 33Q7 23 6 6Q12 14 26 18Q35 20 38 31L46 24Q52 19 57 25L62 27 55 29Q49 49 25 46L12 58 15 50ZM34 23Q31 12 21 6Q38 9 43 23M11 17Q17 24 26 25M16 26 25 30M31 40Q42 40 48 32M51 25h.5M58 28l1 12m0-4q-8-2-7-6 5 0 7 6m0 3q1-6 4-6',
  },
  {
    value: 'path', title: 'Дорога до світла', legacyKey: 'belief-4',
    path: 'M2 53Q18 49 28 34L34 34Q40 48 62 53M13 54Q27 50 31 40Q33 50 46 55M18 37a15 15 0 1 1 27 0M32 2V9m-12-5 3 7M10 10l6 6M3 20l8 2m-10 9 9-1m-6 12 8-4m33-34-4 7m13-1-6 6m13 4-8 2m10 9-9-1m6 12-8-4',
  },
  {
    value: 'water', title: 'Крапля та хвилі', legacyKey: 'belief-5',
    path: 'M32 3Q24 17 21 23A12 12 0 1 0 43 23Q38 14 32 3ZM26 25q-3 6 4 9M4 40Q10 35 16 40T28 40T40 40T52 40Q56 37 61 40M4 47Q10 42 16 47T28 47T40 47T52 47Q56 44 61 47M10 55Q16 50 22 55T34 55T46 55Q51 52 55 54',
  },
  {
    value: 'church', title: 'Церква', legacyKey: 'belief-6',
    path: 'M2 54H62M6 54V30L25 18 42 30V54M25 18V4M20 9H30M42 32H54L60 38H42M57 38V54M19 54V43a6 6 0 0 1 12 0V54M25 42V54M2 29 25 14 46 29M21 29a4 4 0 1 1 8 0 4 4 0 1 1-8 0M10 35v7m4-7v7m22-7v7m13 0v5M14 59h24',
  },
  {
    value: 'supper', title: 'Хліб і чаша', legacyKey: 'belief-7',
    path: 'M28 10H56Q56 34 42 34Q28 34 28 10ZM31 18Q37 15 43 18T54 18M42 34V50L51 54H33L40 50M39 19l-3 6M45 20l-5 8M49 22l-5 7M4 49C-3 31 31 26 36 43Q40 56 4 49ZM12 36q6 0 7 6m0-8q7 0 8 6M8 55H28',
  },
  {
    value: 'rings', title: 'Обручки', legacyKey: 'belief-8',
    path: 'M9 48a15 15 0 1 1 22-20M32 40A15 15 0 0 1 9 48M34 22A15 15 0 1 1 29 45M26 40A15 15 0 0 1 29 26M13 45a11 11 0 1 1 13-17M29 40a11 11 0 0 1-13 7M35 26a11 11 0 1 1-5 10M31 3V16M19 8l4 7M44 8l-4 7M28 56h8',
  },
  {
    value: 'cloud', title: 'Хмара з променями', legacyKey: 'belief-9',
    path: 'M6 39Q11 32 17 35C16 24 34 19 39 30Q50 25 53 36Q60 36 61 42H6Q1 42 6 39ZM19 24A14 14 0 0 1 46 24M32 2V7M16 6l4 5M6 16l7 3m35-13-4 5m14 5-7 3M22 47 16 56m16-9v14m9-14 6 9m-35-9-6 4m46-4 6 4',
  },
  branch,
] as const

export type BeliefIconKey = typeof beliefSymbols[number]['value']

export function getBeliefSymbol(key: string, iconKey?: string | null) {
  return beliefSymbols.find(symbol => iconKey
    ? symbol.value === iconKey
    : 'legacyKey' in symbol && symbol.legacyKey === key
  ) ?? branch
}
