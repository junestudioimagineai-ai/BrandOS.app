// Pricing Engine for BrandOS
// Currency rates (update monthly, hardcoded)

const USD_TO_NGN = 1600
const GBP_TO_NGN = 2050
const AUD_TO_NGN = 1020
const EUR_TO_NGN = 1750

const MARKUP = 2 // 100% profit — we double the cost

export type DisplayCurrency = 'NGN' | 'USD' | 'GBP' | 'AUD'

/**
 * Calculate price based on provider rate and quantity
 * @param providerRatePer1000 - The provider's rate per 1000 units in USD
 * @param quantity - The quantity to order
 * @param displayCurrency - The currency to display the price in
 * @returns The calculated price in the specified currency
 */
export function calculatePrice(
  providerRatePer1000: number,
  quantity: number,
  displayCurrency: DisplayCurrency
): number {
  // Calculate cost in USD
  const costUSD = (providerRatePer1000 / 1000) * quantity
  
  // Apply markup to get selling price in USD
  const sellingUSD = costUSD * MARKUP
  
  // Convert to requested currency
  switch (displayCurrency) {
    case 'NGN':
      return sellingUSD * USD_TO_NGN
    case 'USD':
      return sellingUSD
    case 'GBP':
      return sellingUSD * (USD_TO_NGN / GBP_TO_NGN)
    case 'AUD':
      return sellingUSD * (USD_TO_NGN / AUD_TO_NGN)
    default:
      return sellingUSD
  }
}

/**
 * Format a number as currency string
 * @param amount - The amount to format
 * @param currency - The currency code
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: DisplayCurrency): string {
  const roundedAmount = Math.round(amount * 100) / 100
  
  switch (currency) {
    case 'NGN':
      return `₦${roundedAmount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'USD':
      return `$${roundedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'GBP':
      return `£${roundedAmount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'AUD':
      return `A$${roundedAmount.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    default:
      return `$${roundedAmount.toFixed(2)}`
  }
}

/**
 * Get exchange rate from NGN to another currency
 */
export function getExchangeRate(from: DisplayCurrency, to: DisplayCurrency): number {
  if (from === to) return 1
  
  const rates: Record<DisplayCurrency, number> = {
    NGN: 1,
    USD: 1 / USD_TO_NGN,
    GBP: GBP_TO_NGN / USD_TO_NGN / USD_TO_NGN * USD_TO_NGN,
    AUD: AUD_TO_NGN / USD_TO_NGN
  }
  
  // Simplified conversion through USD
  const toUSD: Record<DisplayCurrency, number> = {
    NGN: 1 / USD_TO_NGN,
    USD: 1,
    GBP: USD_TO_NGN / GBP_TO_NGN,
    AUD: USD_TO_NGN / AUD_TO_NGN
  }
  
  const fromUSD: Record<DisplayCurrency, number> = {
    NGN: USD_TO_NGN,
    USD: 1,
    GBP: GBP_TO_NGN / USD_TO_NGN,
    AUD: AUD_TO_NGN / USD_TO_NGN
  }
  
  return toUSD[from] * fromUSD[to]
}

/**
 * Convert amount between currencies
 */
export function convertCurrency(amount: number, from: DisplayCurrency, to: DisplayCurrency): number {
  if (from === to) return amount
  
  const rates: Record<string, number> = {
    'NGN-USD': 1 / USD_TO_NGN,
    'NGN-GBP': 1 / GBP_TO_NGN,
    'NGN-AUD': 1 / AUD_TO_NGN,
    'USD-NGN': USD_TO_NGN,
    'USD-GBP': USD_TO_NGN / GBP_TO_NGN,
    'USD-AUD': USD_TO_NGN / AUD_TO_NGN,
    'GBP-NGN': GBP_TO_NGN,
    'GBP-USD': GBP_TO_NGN / USD_TO_NGN,
    'GBP-AUD': GBP_TO_NGN / AUD_TO_NGN,
    'AUD-NGN': AUD_TO_NGN,
    'AUD-USD': AUD_TO_NGN / USD_TO_NGN,
    'AUD-GBP': AUD_TO_NGN / GBP_TO_NGN,
  }
  
  const key = `${from}-${to}`
  return amount * (rates[key] || 1)
}

/**
 * Calculate bundle price with discount
 */
export function calculateBundlePrice(
  items: Array<{ ratePer1000: number; quantity: number }>,
  displayCurrency: DisplayCurrency,
  discountPercent: number = 0
): number {
  const total = items.reduce((sum, item) => {
    return sum + calculatePrice(item.ratePer1000, item.quantity, displayCurrency)
  }, 0)
  
  if (discountPercent > 0) {
    return total * (1 - discountPercent / 100)
  }
  
  return total
}

export const CURRENCY_RATES = {
  USD_TO_NGN,
  GBP_TO_NGN,
  AUD_TO_NGN,
  EUR_TO_NGN,
  MARKUP,
}
