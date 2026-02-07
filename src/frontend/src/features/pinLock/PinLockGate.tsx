import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Button } from '@/components/ui/button';
import { isPinEnabled, verifyPin } from './pinStorage';

interface PinLockGateProps {
  children: React.ReactNode;
}

export default function PinLockGate({ children }: PinLockGateProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    setIsLocked(isPinEnabled());
    setIsChecking(false);
  }, []);

  const handleUnlock = async () => {
    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    const isValid = await verifyPin(pin);
    if (isValid) {
      setIsLocked(false);
      setError('');
    } else {
      setError('Incorrect PIN. Please try again.');
      setPin('');
    }
  };

  if (isChecking) {
    return null;
  }

  if (!isLocked) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Enter PIN</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <InputOTP
              maxLength={4}
              value={pin}
              onChange={(value) => {
                setPin(value);
                setError('');
              }}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          <Button onClick={handleUnlock} className="w-full">
            Unlock
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
