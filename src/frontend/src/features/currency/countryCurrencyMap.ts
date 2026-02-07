export interface CurrencySettings {
  country: string;
  currencyCode: string;
  locale: string;
  symbol: string;
}

export const COUNTRY_CURRENCY_MAP: Record<string, CurrencySettings> = {
  'India': {
    country: 'India',
    currencyCode: 'INR',
    locale: 'en-IN',
    symbol: '₹',
  },
  'United States': {
    country: 'United States',
    currencyCode: 'USD',
    locale: 'en-US',
    symbol: '$',
  },
  'United Kingdom': {
    country: 'United Kingdom',
    currencyCode: 'GBP',
    locale: 'en-GB',
    symbol: '£',
  },
  'European Union': {
    country: 'European Union',
    currencyCode: 'EUR',
    locale: 'en-EU',
    symbol: '€',
  },
  'Japan': {
    country: 'Japan',
    currencyCode: 'JPY',
    locale: 'ja-JP',
    symbol: '¥',
  },
  'Australia': {
    country: 'Australia',
    currencyCode: 'AUD',
    locale: 'en-AU',
    symbol: 'A$',
  },
  'Canada': {
    country: 'Canada',
    currencyCode: 'CAD',
    locale: 'en-CA',
    symbol: 'C$',
  },
  'China': {
    country: 'China',
    currencyCode: 'CNY',
    locale: 'zh-CN',
    symbol: '¥',
  },
};

export function getCurrencySettingsForCountry(country: string): CurrencySettings | null {
  return COUNTRY_CURRENCY_MAP[country] || null;
}
