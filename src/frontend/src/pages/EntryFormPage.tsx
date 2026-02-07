import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { useFinanceData, useAddEntry, useUpdateEntry } from '@/features/finance/queries';
import { CATEGORY_OPTIONS } from '@/features/finance/categoryOptions';
import { validateAmount } from '@/features/finance/validation';
import { EntryType, Status } from '@/backend';
import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function EntryFormPage() {
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const search = useSearch({ strict: false }) as { type?: string };
  const entryId = params.id ? BigInt(params.id) : null;
  
  const { entries } = useFinanceData();
  const addEntry = useAddEntry();
  const updateEntry = useUpdateEntry();

  const existingEntry = entryId ? entries.find(e => e.id === entryId) : null;

  const [entryType, setEntryType] = useState<'income' | 'expense'>(
    existingEntry?.entryType === EntryType.income ? 'income' : 
    search.type === 'income' ? 'income' : 
    search.type === 'expense' ? 'expense' : 
    'expense'
  );
  const [amount, setAmount] = useState(existingEntry ? (Number(existingEntry.amount) / 100).toString() : '');
  const [category, setCategory] = useState(existingEntry?.category || '');
  const [customCategory, setCustomCategory] = useState('');
  const [note, setNote] = useState(existingEntry?.note || '');
  const [date, setDate] = useState<Date>(existingEntry ? new Date(Number(existingEntry.timestamp) / 1_000_000) : new Date());
  const [status, setStatus] = useState<'upcoming' | 'paidReceived'>(
    existingEntry?.status === Status.upcoming ? 'upcoming' : 'paidReceived'
  );
  const [isRecurring, setIsRecurring] = useState(existingEntry?.isRecurring || false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validatedAmount = validateAmount(amount);
    if (validatedAmount === null) {
      toast.error('Please enter a valid amount');
      return;
    }

    const finalCategory = category === 'custom' ? customCategory : category;
    if (!finalCategory) {
      toast.error('Please select or enter a category');
      return;
    }

    const amountInCents = Math.round(validatedAmount * 100);
    const timestamp = BigInt(date.getTime() * 1_000_000);
    const entryTypeEnum = entryType === 'income' ? EntryType.income : EntryType.expense;
    const statusEnum = status === 'upcoming' ? Status.upcoming : Status.paidReceived;

    if (existingEntry) {
      updateEntry.mutate(
        {
          id: existingEntry.id,
          entryType: entryTypeEnum,
          amount: BigInt(amountInCents),
          category: finalCategory,
          note,
          timestamp,
          status: statusEnum,
        },
        {
          onSuccess: () => {
            toast.success('Entry updated successfully');
            navigate({ to: '/entries' });
          },
          onError: () => {
            toast.error('Failed to update entry');
          },
        }
      );
    } else {
      addEntry.mutate(
        {
          entryType: entryTypeEnum,
          amount: BigInt(amountInCents),
          category: finalCategory,
          note,
          timestamp,
          status: statusEnum,
          isRecurring: entryType === 'expense' ? isRecurring : false,
        },
        {
          onSuccess: () => {
            toast.success('Entry added successfully');
            navigate({ to: '/entries' });
          },
          onError: () => {
            toast.error('Failed to add entry');
          },
        }
      );
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/entries' })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {existingEntry ? 'Edit Entry' : 'Add Entry'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {existingEntry ? 'Update your financial entry' : 'Record a new income or expense'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Entry Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select value={entryType} onValueChange={(v: 'income' | 'expense') => setEntryType(v)}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Custom...</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {category === 'custom' && (
              <div className="space-y-2">
                <Label htmlFor="customCategory">Custom Category</Label>
                <Input
                  id="customCategory"
                  placeholder="Enter category name"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(v: 'upcoming' | 'paidReceived') => setStatus(v)}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paidReceived">
                    {entryType === 'income' ? 'Received' : 'Paid'}
                  </SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {entryType === 'expense' && !existingEntry && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="recurring"
                  checked={isRecurring}
                  onCheckedChange={(checked) => setIsRecurring(checked as boolean)}
                />
                <Label htmlFor="recurring" className="text-sm font-normal cursor-pointer">
                  Recurring monthly expense
                </Label>
              </div>
            )}

            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(date, 'PPP')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Note (Optional)</Label>
              <Textarea
                id="note"
                placeholder="Add any additional details..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate({ to: '/entries' })} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={addEntry.isPending || updateEntry.isPending} className="flex-1">
                {addEntry.isPending || updateEntry.isPending ? 'Saving...' : existingEntry ? 'Update Entry' : 'Add Entry'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
