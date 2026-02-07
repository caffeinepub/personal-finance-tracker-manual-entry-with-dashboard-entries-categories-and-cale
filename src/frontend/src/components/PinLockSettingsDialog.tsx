import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Switch } from '@/components/ui/switch';
import { usePinLock } from '@/features/pinLock/usePinLock';
import { useState } from 'react';
import { toast } from 'sonner';

interface PinLockSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PinLockSettingsDialog({ open, onOpenChange }: PinLockSettingsDialogProps) {
  const { isEnabled, enablePin, disablePin, changePin } = usePinLock();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [mode, setMode] = useState<'view' | 'enable' | 'change'>('view');

  const handleReset = () => {
    setNewPin('');
    setConfirmPin('');
    setCurrentPin('');
    setMode('view');
  };

  const handleEnablePin = () => {
    if (newPin.length !== 4) {
      toast.error('PIN must be 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      toast.error('PINs do not match');
      return;
    }
    enablePin(newPin);
    toast.success('PIN lock enabled');
    handleReset();
    onOpenChange(false);
  };

  const handleDisablePin = () => {
    disablePin();
    toast.success('PIN lock disabled');
    handleReset();
  };

  const handleChangePin = async () => {
    if (newPin.length !== 4) {
      toast.error('PIN must be 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      toast.error('PINs do not match');
      return;
    }
    const success = await changePin(currentPin, newPin);
    if (success) {
      toast.success('PIN changed successfully');
      handleReset();
      onOpenChange(false);
    } else {
      toast.error('Current PIN is incorrect');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) handleReset(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>PIN Lock Settings</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {mode === 'view' && (
            <>
              <div className="flex items-center justify-between">
                <Label htmlFor="pin-enabled">PIN Lock</Label>
                <Switch
                  id="pin-enabled"
                  checked={isEnabled}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setMode('enable');
                    } else {
                      handleDisablePin();
                    }
                  }}
                />
              </div>
              {isEnabled && (
                <Button variant="outline" onClick={() => setMode('change')} className="w-full">
                  Change PIN
                </Button>
              )}
            </>
          )}

          {mode === 'enable' && (
            <>
              <div className="space-y-2">
                <Label>New PIN</Label>
                <InputOTP maxLength={4} value={newPin} onChange={setNewPin}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <div className="space-y-2">
                <Label>Confirm PIN</Label>
                <InputOTP maxLength={4} value={confirmPin} onChange={setConfirmPin}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </>
          )}

          {mode === 'change' && (
            <>
              <div className="space-y-2">
                <Label>Current PIN</Label>
                <InputOTP maxLength={4} value={currentPin} onChange={setCurrentPin}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <div className="space-y-2">
                <Label>New PIN</Label>
                <InputOTP maxLength={4} value={newPin} onChange={setNewPin}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              <div className="space-y-2">
                <Label>Confirm New PIN</Label>
                <InputOTP maxLength={4} value={confirmPin} onChange={setConfirmPin}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </>
          )}
        </div>
        {mode !== 'view' && (
          <DialogFooter>
            <Button variant="outline" onClick={handleReset}>
              Cancel
            </Button>
            <Button onClick={mode === 'enable' ? handleEnablePin : handleChangePin}>
              {mode === 'enable' ? 'Enable' : 'Change PIN'}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
