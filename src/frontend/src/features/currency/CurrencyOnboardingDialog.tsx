import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useCurrencyContext } from './CurrencyProvider';
import { SUPPORTED_COUNTRIES } from './currencyOptions';
import { getCurrencySettingsForCountry } from './countryCurrencyMap';
import { toast } from 'sonner';

export default function CurrencyOnboardingDialog() {
  const { isOnboardingNeeded, isLoading, setCountryPreference } = useCurrencyContext();
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!selectedCountry) {
      toast.error('Please select a country');
      return;
    }

    const settings = getCurrencySettingsForCountry(selectedCountry);
    if (!settings) {
      toast.error('Invalid country selection');
      return;
    }

    setIsSaving(true);
    try {
      await setCountryPreference(settings.country, settings.currencyCode, settings.locale);
      toast.success(`Currency set to ${settings.symbol} ${settings.currencyCode}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save preference');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !isOnboardingNeeded) {
    return null;
  }

  return (
    <Dialog open={true} modal>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Welcome to FinanceTracker</DialogTitle>
          <DialogDescription>
            Which country do you live in? This will set your preferred currency.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Select value={selectedCountry} onValueChange={setSelectedCountry}>
              <SelectTrigger id="country">
                <SelectValue placeholder="Select your country" />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_COUNTRIES.map((country) => (
                  <SelectItem key={country} value={country}>
                    {country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={isSaving || !selectedCountry} className="w-full">
            {isSaving ? 'Saving...' : 'Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
