import { getCachedExchangeRates, convertCurrency, getExchangeRate } from '../cron/tasks/update-exchange-rates';
import logger from '../utils/logger';

/**
 * Format currency amount with proper decimal places
 * @param amount - Amount to format
 * @param currency - Currency code (e.g., 'USD')
 * @param decimals - Number of decimal places (default: 2)
 */
export function formatCurrency(amount: number, currency: string, decimals: number = 2): string {
  return `${currency} ${amount.toFixed(decimals)}`;
}

/**
 * Convert and format currency
 * @param amount - Amount to convert
 * @param fromCurrency - Source currency
 * @param toCurrency - Target currency
 * @param decimals - Decimal places for result
 */
export async function convertAndFormat(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  decimals: number = 2
): Promise<string | null> {
  const converted = await convertCurrency(amount, fromCurrency, toCurrency);

  if (converted === null) {
    return null;
  }

  return formatCurrency(converted, toCurrency, decimals);
}

/**
 * Get all available currency rates
 */
export async function getAllRates(): Promise<{ [key: string]: number } | null> {
  try {
    const rates = await getCachedExchangeRates();
    return rates ? rates.rates : null;
  } catch (error) {
    logger.error('[Currency Helper] => Error getting all rates:', error);
    return null;
  }
}

/**
 * Get base currency from cached rates
 */
export async function getBaseCurrency(): Promise<string | null> {
  try {
    const rates = await getCachedExchangeRates();
    return rates ? rates.base : null;
  } catch (error) {
    logger.error('[Currency Helper] => Error getting base currency:', error);
    return null;
  }
}

/**
 * Check if a currency is supported
 * @param currencyCode - Currency code to check
 */
export async function isCurrencySupported(currencyCode: string): Promise<boolean> {
  try {
    const rates = await getCachedExchangeRates();
    if (!rates) {
      return false;
    }

    // Check if it's the base currency or exists in rates
    return currencyCode === rates.base || currencyCode in rates.rates;
  } catch (error) {
    logger.error('[Currency Helper] => Error checking currency support:', error);
    return false;
  }
}

/**
 * Get supported currencies list
 */
export async function getSupportedCurrencies(): Promise<string[]> {
  try {
    const rates = await getCachedExchangeRates();
    if (!rates) {
      return [];
    }

    const currencies = [rates.base, ...Object.keys(rates.rates)];
    return [...new Set(currencies)]; // Remove duplicates
  } catch (error) {
    logger.error('[Currency Helper] => Error getting supported currencies:', error);
    return [];
  }
}

export { convertCurrency, getExchangeRate, getCachedExchangeRates };
