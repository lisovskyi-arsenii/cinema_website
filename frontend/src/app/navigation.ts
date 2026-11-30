export interface MenuItem {
  label: string
  to?: string
  children?: MenuItem[]
}

export const MAIN_MENU: MenuItem[] = [
  { label: 'Головна', to: '/' },
  {
    label: 'Афіша',
    to: '/movies',
    children: [
      { label: 'Зараз у кіно', to: '/movies?status=NOW' },
      { label: 'Скоро', to: '/movies?status=SOON' },
    ],
  },
  { label: 'Розклад', to: '/schedule' },
  {
    label: 'Кінотеатр',
    to: '/cinema/about',
    children: [
      { label: 'Про нас', to: '/cinema/about' },
      { label: 'Зали', to: '/cinema/halls' },
      { label: 'Галерея', to: '/cinema/gallery' },
    ],
  },
  { label: 'Контакти', to: '/contacts' },
]

export const CINEMA_MENU: MenuItem[] = [
  {
    label: 'Про нас',
    to: '/cinema/about',
    children: [
      { label: 'Наша історія', to: '/cinema/about#history' },
      { label: 'Технології', to: '/cinema/about#technology' },
      { label: 'Сервіс', to: '/cinema/about#service' },
    ],
  },
  {
    label: 'Зали',
    to: '/cinema/halls',
    children: [
      { label: 'Для сімейного перегляду', to: '/cinema/halls#family' },
      { label: 'Формати показу', to: '/cinema/halls#formats' },
    ],
  },
  { label: 'Галерея', to: '/cinema/gallery' },
]

/** The home page and the cinema section use the whole window; other pages keep a reading column. */
export const isWidePage = (pathname: string): boolean => pathname === '/' || /^\/cinema(\/|$)/.test(pathname)

export const CRUMB_LABELS: Record<string, string> = {
  movies: 'Афіша',
  schedule: 'Розклад',
  cinema: 'Кінотеатр',
  about: 'Про нас',
  halls: 'Зали',
  gallery: 'Галерея',
  contacts: 'Контакти',
  profile: 'Мій кабінет',
  login: 'Вхід',
  register: 'Реєстрація',
  booking: 'Бронювання',
}
