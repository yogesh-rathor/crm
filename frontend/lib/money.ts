export const CURRENCY_OPTIONS = [
  { code: 'INR', label: 'INR (₹)', symbol: '₹' },
  { code: 'USD', label: 'USD ($)', symbol: '$' },
  { code: 'EUR', label: 'EUR (€)', symbol: '€' },
  { code: 'GBP', label: 'GBP (£)', symbol: '£' },
  { code: 'AED', label: 'AED (د.إ)', symbol: 'د.إ' },
] as const

export type CurrencyCode = (typeof CURRENCY_OPTIONS)[number]['code']

const WORKSPACE_CURRENCY_KEY = 'workspace_currency'

export function getWorkspaceCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'INR'
  const saved = window.localStorage.getItem(WORKSPACE_CURRENCY_KEY)
  return CURRENCY_OPTIONS.find((option) => option.code === saved)?.code || 'INR'
}

export function setWorkspaceCurrency(currency: string) {
  if (typeof window === 'undefined' || !CURRENCY_OPTIONS.some((option) => option.code === currency)) return
  window.localStorage.setItem(WORKSPACE_CURRENCY_KEY, currency)
}

export function parseMoneyAmount(amount: number | string | null | undefined) {
  const normalizedAmount = typeof amount === 'string'
    ? amount.trim().replace(/,/g, '').replace(/[^\d.-]/g, '')
    : amount
  const value = Number(normalizedAmount ?? 0)
  return Number.isFinite(value) ? value : 0
}

export function formatMoney(amount: number | string | null | undefined, currency?: string) {
  const currencyOption = CURRENCY_OPTIONS.find((option) => option.code === (currency || getWorkspaceCurrency())) || CURRENCY_OPTIONS[0]
  const formattedValue = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(parseMoneyAmount(amount))
  return currencyOption.code === 'AED' ? `${currencyOption.symbol} ${formattedValue}` : `${currencyOption.symbol}${formattedValue}`
}
