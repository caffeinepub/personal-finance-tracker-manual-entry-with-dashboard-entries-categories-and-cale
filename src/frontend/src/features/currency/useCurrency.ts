import { useCurrencyContext } from './CurrencyProvider';

export function useCurrency() {
  const { currencyCode, locale } = useCurrencyContext();

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  };

  return {
    currencyCode,
    locale,
    formatCurrency,
  };
}
