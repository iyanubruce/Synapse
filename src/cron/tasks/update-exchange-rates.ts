import logger from '../../utils/logger';
import config from '../../config/env';
import * as Redis from '../../utils/redis';
import BadGatewayError from '../../errors/badGatewayError';

const EXCHANGE_RATES_CACHE_KEY = 'exchange_rates:latest';
const CACHE_EXPIRY_SECONDS = 3600; // 1 hour

interface ExchangeRatesResponse {
  success: boolean;
  timestamp: number;
  base: string;
  date: string;
  rates: {
    [currencyCode: string]: number;
  };
}

/**
 * Fetches the latest exchange rates from ExchangeRatesAPI
 */
async function fetchExchangeRates(): Promise<ExchangeRatesResponse | null> {
  try {
    const url = `${config.exchangeRatesApi.baseUrl}/latest?access_key=${config.exchangeRatesApi.apiKey}&base=USD`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      logger.error(`[Exchange Rates API] => HTTP Error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data: ExchangeRatesResponse = await response.json();

    if (!data.success) {
      logger.error('[Exchange Rates API] => API returned success:', data);
      return null;
    }
    console.log('data is:', data);
    return data;
  } catch (error) {
    console.log('error is  ', error);
    logger.error(`[Exchange Rates API] => Fetch error: ${error}`);
    return null;
  }
}

/**
 * Stores exchange rates in Redis for easy retrieval
 */
async function storeExchangeRatesInRedis(data: ExchangeRatesResponse): Promise<void> {
  try {
    // Store the entire response as JSON
    await Redis.set(EXCHANGE_RATES_CACHE_KEY, JSON.stringify(data), CACHE_EXPIRY_SECONDS);

    // Store individual rates for quick access (optional)
    const rateKeys: string[] = [];
    for (const [currency, rate] of Object.entries(data.rates)) {
      const key = `exchange_rate:${data.base}:${currency}`;
      await Redis.set(key, rate.toString(), CACHE_EXPIRY_SECONDS);
      rateKeys.push(key);
    }

    logger.info(
      `[Exchange Rates] => Stored ${Object.keys(data.rates).length} rates in Redis (base: ${data.base}, date: ${data.date})`
    );
  } catch (error) {
    logger.error('[Exchange Rates] => Redis storage error:', error);
    throw error;
  }
}

/**
 * Main cron job function to update exchange rates
 */
export async function ProcessExchangeRateUpdate(): Promise<any> {
  try {
    logger.info(`[Updating exchange rates] => Started at ${new Date()}`);

    const ratesData = await fetchExchangeRates();

    if (!ratesData) {
      logger.error('[Exchange Rates] => Failed to fetch rates');
      return;
    }

    await storeExchangeRatesInRedis(ratesData);

    logger.info(`[Exchange Rates] => Update completed at ${new Date()}`);
  } catch (error) {
    logger.error('[Error - Updating exchange rates] => ', error);
  }
}

/**
 * Helper function to get cached exchange rates from Redis
 */
export async function getCachedExchangeRates(): Promise<ExchangeRatesResponse | null> {
  try {
    const cachedData = await Redis.get(EXCHANGE_RATES_CACHE_KEY);

    if (!cachedData) {
      logger.warn('[Exchange Rates] => No cached rates found');
      return null;
    }

    return JSON.parse(cachedData);
  } catch (error) {
    logger.error('[Exchange Rates] => Error retrieving cached rates:', error);
    return null;
  }
}

/**
 * Convert amount from one currency to another using cached rates
 * @param amount - Amount to convert
 * @param fromCurrency - Source currency code (e.g., 'USD')
 * @param toCurrency - Target currency code (e.g., 'GBP')
 * @returns Converted amount or null if conversion fails
 */
export async function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number | null> {
  try {
    const rates = await getCachedExchangeRates();

    if (!rates) {
      logger.error('[Currency Conversion] => No exchange rates available');
      return null;
    }

    // If currencies are the same, return the same amount
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const baseCurrency = rates.base;

    // Convert to base currency first if needed
    let amountInBase = amount;
    if (fromCurrency !== baseCurrency) {
      const fromRate = rates.rates[fromCurrency];
      if (!fromRate) {
        logger.error(`[Currency Conversion] => Rate not found for ${fromCurrency}`);
        return null;
      }
      amountInBase = amount / fromRate;
    }

    // Convert from base to target currency
    if (toCurrency === baseCurrency) {
      return amountInBase;
    }

    const toRate = rates.rates[toCurrency];
    if (!toRate) {
      logger.error(`[Currency Conversion] => Rate not found for ${toCurrency}`);
      return null;
    }

    const convertedAmount = amountInBase * toRate;
    if (typeof convertedAmount !== 'number' || isNaN(convertedAmount)) {
      throw new BadGatewayError('Currency conversion returned invalid value');
    }
    return convertedAmount;
  } catch (error) {
    logger.error('[Currency Conversion] => Error:', error);
    return null;
  }
}

/**
 * Get exchange rate between two currencies
 * @param fromCurrency - Source currency code
 * @param toCurrency - Target currency code
 * @returns Exchange rate or null if not found
 */
export async function getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number | null> {
  try {
    // Check if we have a cached individual rate
    const cachedRate = await Redis.get(`exchange_rate:${fromCurrency}:${toCurrency}`);
    if (cachedRate) {
      return parseFloat(cachedRate);
    }

    // Otherwise, calculate from full rates
    const rates = await getCachedExchangeRates();
    if (!rates) {
      return null;
    }

    if (fromCurrency === toCurrency) {
      return 1;
    }

    const baseCurrency = rates.base;

    // If from currency is base, directly return the rate
    if (fromCurrency === baseCurrency) {
      return rates.rates[toCurrency] || null;
    }

    // If to currency is base, return inverse
    if (toCurrency === baseCurrency) {
      const fromRate = rates.rates[fromCurrency];
      return fromRate ? 1 / fromRate : null;
    }

    // Cross-currency conversion
    const fromRate = rates.rates[fromCurrency];
    const toRate = rates.rates[toCurrency];

    if (!fromRate || !toRate) {
      return null;
    }

    return toRate / fromRate;
  } catch (error) {
    logger.error('[Get Exchange Rate] => Error:', error);
    return null;
  }
}
