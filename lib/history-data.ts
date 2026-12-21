// Shared by the first Studio document and the site until it is published.
export const TODAY = 'Сьогодні'

export const initialHistory = [
  {
    _key: 'today', year: TODAY, title: 'Життя громади',
    description: 'Ми зустрічаємося в Домі молитви в Бориславі й у домашніх групах. Разом служимо місту й ділимося Євангелієм.',
  },
  {
    _key: 'mission', year: '2005', title: 'Розширення місії',
    description: 'Громада розширює соціальне служіння й допомагає сім’ям, які опинилися у скруті.',
  },
  {
    _key: 'house', year: '1998', title: 'Перший Дім молитви',
    description: 'У громади з’явився перший власний Дім молитви. На зібрання могло приходити більше людей.',
  },
  {
    _key: 'beginning', year: '1992', title: 'Зародження церкви',
    description: 'У Бориславі громада збирається на недільні богослужіння. Починають діяти перші служіння.',
  },
]

export function isHistoryYear(value: string) {
  return value === TODAY || /^[1-9]\d{3}$/.test(value)
}
