import { EntryType, type FinanceEntry } from '@/backend';

export function filterAndSortEntries(
  entries: FinanceEntry[],
  typeFilter: 'all' | 'income' | 'expense',
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
): FinanceEntry[] {
  let filtered = [...entries];

  if (typeFilter === 'income') {
    filtered = filtered.filter((e) => e.entryType === EntryType.income);
  } else if (typeFilter === 'expense') {
    filtered = filtered.filter((e) => e.entryType === EntryType.expense);
  }

  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'date-desc':
        return Number(b.timestamp - a.timestamp);
      case 'date-asc':
        return Number(a.timestamp - b.timestamp);
      case 'amount-desc':
        return Number(b.amount - a.amount);
      case 'amount-asc':
        return Number(a.amount - b.amount);
      default:
        return 0;
    }
  });

  return filtered;
}
