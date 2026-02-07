import { EntryType, Status, type FinanceEntry } from '@/backend';

export function computeUpcomingIncome(entries: FinanceEntry[]): number {
  return entries
    .filter((e) => e.entryType === EntryType.income)
    .reduce((sum, e) => sum + Number(e.amount) / 100, 0);
}

export function computeUpcomingExpenses(entries: FinanceEntry[]): number {
  return entries
    .filter((e) => e.entryType === EntryType.expense)
    .reduce((sum, e) => sum + Number(e.amount) / 100, 0);
}

export function computeNetBalance(
  currentMoney: number,
  savings: number,
  upcomingIncome: number,
  upcomingExpenses: number
): number {
  return currentMoney + savings + upcomingIncome - upcomingExpenses;
}

export function computeMonthlyTotals(
  entries: FinanceEntry[],
  month: number,
  year: number
): { income: number; expenses: number; net: number } {
  const monthlyEntries = entries.filter((entry) => {
    if (entry.status !== Status.paidReceived) return false;
    const entryDate = new Date(Number(entry.timestamp) / 1_000_000);
    return entryDate.getMonth() === month && entryDate.getFullYear() === year;
  });

  const income = monthlyEntries
    .filter((e) => e.entryType === EntryType.income)
    .reduce((sum, e) => sum + Number(e.amount) / 100, 0);

  const expenses = monthlyEntries
    .filter((e) => e.entryType === EntryType.expense)
    .reduce((sum, e) => sum + Number(e.amount) / 100, 0);

  return {
    income,
    expenses,
    net: income - expenses,
  };
}
