import { useEffect, useRef } from 'react';
import { useFinanceData, useAddEntry } from './queries';
import { EntryType, Status } from '@/backend';

const generatedMonths = new Set<string>();

export function useEnsureRecurringForMonth(month: number, year: number) {
  const { entries, recurringTemplates } = useFinanceData();
  const addEntry = useAddEntry();
  const hasRun = useRef(false);

  useEffect(() => {
    const monthKey = `${year}-${month}`;
    
    if (generatedMonths.has(monthKey) || hasRun.current) {
      return;
    }

    hasRun.current = true;

    const monthlyEntries = entries.filter((entry) => {
      const entryDate = new Date(Number(entry.timestamp) / 1_000_000);
      return entryDate.getMonth() === month && entryDate.getFullYear() === year;
    });

    recurringTemplates.forEach((template) => {
      const alreadyExists = monthlyEntries.some(
        (entry) =>
          entry.parentRecurringId === template.id ||
          (entry.category === template.category && entry.amount === template.amount)
      );

      if (!alreadyExists) {
        const monthDate = new Date(year, month, 1);
        const timestamp = BigInt(monthDate.getTime() * 1_000_000);

        addEntry.mutate({
          entryType: EntryType.expense,
          amount: template.amount,
          category: template.category,
          note: template.note,
          timestamp,
          status: Status.upcoming,
          isRecurring: false,
        });
      }
    });

    generatedMonths.add(monthKey);
  }, [month, year, entries, recurringTemplates, addEntry]);
}
