const PIN_ENABLED_KEY = 'pin_lock_enabled';
const PIN_HASH_KEY = 'pin_lock_hash';

export async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isPinEnabled(): boolean {
  return localStorage.getItem(PIN_ENABLED_KEY) === 'true';
}

export function enablePinLock(hashedPin: string): void {
  localStorage.setItem(PIN_ENABLED_KEY, 'true');
  localStorage.setItem(PIN_HASH_KEY, hashedPin);
}

export function disablePinLock(): void {
  localStorage.removeItem(PIN_ENABLED_KEY);
  localStorage.removeItem(PIN_HASH_KEY);
}

export function getStoredPinHash(): string | null {
  return localStorage.getItem(PIN_HASH_KEY);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const storedHash = getStoredPinHash();
  if (!storedHash) return false;
  const inputHash = await hashPin(pin);
  return inputHash === storedHash;
}
