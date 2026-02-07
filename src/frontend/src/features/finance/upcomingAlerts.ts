import { type FinanceEntry, EntryType, Status } from '@/backend';
import { differenceInDays } from 'date-fns';

export interface UpcomingAlert {
  category: string;
  amount: number;
  daysUntil: number;
}

export function getUpcomingAlerts(entries: FinanceEntry[]): UpcomingAlert[] {
  const today = new Date();
  const upcomingEntries = entries.filter((e) => e.status === Status.upcoming);

  const alerts: UpcomingAlert[] = [];

  upcomingEntries.forEach((entry) => {
    const entryDate = new Date(Number(entry.timestamp) / 1_000_000);
    const daysUntil = differenceInDays(entryDate, today);

    if (daysUntil >= 0 && daysUntil <= 7) {
      alerts.push({
        category: entry.category,
        amount: Number(entry.amount) / 100,
        daysUntil,
      });
    }
  });

  return alerts.sort((a, b) => a.daysUntil - b.daysUntil);
}
