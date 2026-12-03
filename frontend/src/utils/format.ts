const CURRENCY = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' })
const DATE_TIME = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeStyle: 'short' })

export const formatMoney = (amount: number) => CURRENCY.format(amount)
export const formatDateTime = (iso: string) => DATE_TIME.format(new Date(iso))

const PLURAL = new Intl.PluralRules('uk-UA')
const MOVIE_FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'фільм', few: 'фільми' }

export const formatMovieCount = (count: number) => `${count} ${MOVIE_FORMS[PLURAL.select(count)] ?? 'фільмів'}`
