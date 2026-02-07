import { EntryType, type FinanceEntry } from '@/backend';

export function computeCategoryTotals(entries: FinanceEntry[]): Record<string, number> {
  const totals: Record<string, number> = {};

  entries
    .filter((e) => e.entryType === EntryType.expense)
    .forEach((e) => {
      const amount = Number(e.amount) / 100;
      totals[e.category] = (totals[e.category] || 0) + amount;
    });

  return totals;
}

export function computeCategoryUpcoming(entries: FinanceEntry[]): Record<string, number> {
  const now = Date.now() * 1_000_000;
  const upcoming: Record<string, number> = {};

  entries
    .filter((e) => e.entryType === EntryType.expense && e.timestamp > now)
    .forEach((e) => {
      const amount = Number(e.amount) / 100;
      upcoming[e.category] = (upcoming[e.category] || 0) + amount;
    });

  return upcoming;
}
