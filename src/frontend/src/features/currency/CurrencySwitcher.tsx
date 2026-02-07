import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrencyContext } from './CurrencyProvider';
import { MANUAL_CURRENCY_OPTIONS } from './currencyOptions';
import { toast } from 'sonner';

export default function CurrencySwitcher() {
  const { currencyCode, switchCurrency } = useCurrencyContext();
  const [isSwitching, setIsSwitching] = useState(false);

  const handleCurrencyChange = async (newCurrencyCode: string) => {
    const option = MANUAL_CURRENCY_OPTIONS.find(opt => opt.currencyCode === newCurrencyCode);
    if (!option) return;

    setIsSwitching(true);
    try {
      await switchCurrency(option.currencyCode, option.locale);
      toast.success(`Currency changed to ${option.symbol} ${option.currencyCode}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to switch currency');
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <Select value={currencyCode} onValueChange={handleCurrencyChange} disabled={isSwitching}>
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {MANUAL_CURRENCY_OPTIONS.map((option) => (
          <SelectItem key={option.currencyCode} value={option.currencyCode}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
