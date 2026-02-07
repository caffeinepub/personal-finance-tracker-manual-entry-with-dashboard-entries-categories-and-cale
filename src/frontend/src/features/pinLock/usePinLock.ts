import { useState, useEffect } from 'react';
import { isPinEnabled, enablePinLock, disablePinLock, verifyPin, hashPin, getStoredPinHash } from './pinStorage';

export function usePinLock() {
  const [isEnabled, setIsEnabled] = useState(isPinEnabled());

  useEffect(() => {
    setIsEnabled(isPinEnabled());
  }, []);

  const enablePin = async (pin: string) => {
    const hashedPin = await hashPin(pin);
    enablePinLock(hashedPin);
    setIsEnabled(true);
  };

  const disablePin = () => {
    disablePinLock();
    setIsEnabled(false);
  };

  const changePin = async (currentPin: string, newPin: string): Promise<boolean> => {
    const isValid = await verifyPin(currentPin);
    if (!isValid) return false;
    const hashedNewPin = await hashPin(newPin);
    enablePinLock(hashedNewPin);
    return true;
  };

  return {
    isEnabled,
    enablePin,
    disablePin,
    changePin,
    verifyPin,
  };
}
