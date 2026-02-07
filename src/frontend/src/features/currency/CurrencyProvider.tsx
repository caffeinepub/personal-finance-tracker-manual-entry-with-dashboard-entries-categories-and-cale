import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useActor } from '@/hooks/useActor';
import type { CurrencyPreference } from '@/backend';

interface CurrencyContextValue {
  currencyCode: string;
  locale: string;
  country: string;
  isLoading: boolean;
  isOnboardingNeeded: boolean;
  error: string | null;
  setCountryPreference: (country: string, currencyCode: string, locale: string) => Promise<void>;
  switchCurrency: (currencyCode: string, locale: string) => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { actor, isFetching: isActorFetching } = useActor();
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [locale, setLocale] = useState('en-US');
  const [country, setCountry] = useState('United States');
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingNeeded, setIsOnboardingNeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadPreference() {
      if (!actor || isActorFetching) return;

      try {
        setIsLoading(true);
        const preference = await actor.getCurrencyPreference();
        
        if (preference) {
          setCurrencyCode(preference.currencyCode);
          setLocale(preference.locale);
          setCountry(preference.country);
          setIsOnboardingNeeded(false);
        } else {
          setIsOnboardingNeeded(true);
        }
      } catch (err) {
        console.error('Failed to load currency preference:', err);
        setError('Failed to load currency preference');
      } finally {
        setIsLoading(false);
      }
    }

    loadPreference();
  }, [actor, isActorFetching]);

  const setCountryPreference = async (newCountry: string, newCurrencyCode: string, newLocale: string) => {
    if (!actor) throw new Error('Actor not initialized');

    try {
      setError(null);
      await actor.setCurrencyPreference(newCountry, newCurrencyCode, newLocale);
      setCountry(newCountry);
      setCurrencyCode(newCurrencyCode);
      setLocale(newLocale);
      setIsOnboardingNeeded(false);
    } catch (err) {
      const errorMessage = 'Failed to save currency preference. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const switchCurrency = async (newCurrencyCode: string, newLocale: string) => {
    if (!actor) throw new Error('Actor not initialized');

    const previousCurrencyCode = currencyCode;
    const previousLocale = locale;

    try {
      setError(null);
      setCurrencyCode(newCurrencyCode);
      setLocale(newLocale);
      
      await actor.switchCurrency(newCurrencyCode, newLocale);
    } catch (err) {
      setCurrencyCode(previousCurrencyCode);
      setLocale(previousLocale);
      const errorMessage = 'Failed to switch currency. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  return (
    <CurrencyContext.Provider
      value={{
        currencyCode,
        locale,
        country,
        isLoading,
        isOnboardingNeeded,
        error,
        setCountryPreference,
        switchCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrencyContext() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrencyContext must be used within CurrencyProvider');
  }
  return context;
}
