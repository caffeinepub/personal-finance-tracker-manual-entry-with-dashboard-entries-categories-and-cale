export const SUPPORTED_COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'European Union',
  'Japan',
  'Australia',
  'Canada',
  'China',
];

export interface ManualCurrencyOption {
  currencyCode: string;
  locale: string;
  symbol: string;
  label: string;
}

export const MANUAL_CURRENCY_OPTIONS: ManualCurrencyOption[] = [
  { currencyCode: 'INR', locale: 'en-IN', symbol: '₹', label: 'Indian Rupee (₹)' },
  { currencyCode: 'USD', locale: 'en-US', symbol: '$', label: 'US Dollar ($)' },
  { currencyCode: 'GBP', locale: 'en-GB', symbol: '£', label: 'British Pound (£)' },
  { currencyCode: 'EUR', locale: 'en-EU', symbol: '€', label: 'Euro (€)' },
  { currencyCode: 'JPY', locale: 'ja-JP', symbol: '¥', label: 'Japanese Yen (¥)' },
  { currencyCode: 'AUD', locale: 'en-AU', symbol: 'A$', label: 'Australian Dollar (A$)' },
  { currencyCode: 'CAD', locale: 'en-CA', symbol: 'C$', label: 'Canadian Dollar (C$)' },
  { currencyCode: 'CNY', locale: 'zh-CN', symbol: '¥', label: 'Chinese Yuan (¥)' },
];
