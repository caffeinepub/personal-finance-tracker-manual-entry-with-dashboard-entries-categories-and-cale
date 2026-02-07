import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek } from 'date-fns';
import { EntryType, type FinanceEntry } from '@/backend';

export function generateMonthGrid(date: Date): (Date | null)[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return days.map((day) => {
    if (day < monthStart || day > monthEnd) {
      return null;
    }
    return day;
  });
}

export function generateMonthGridForMonth(month: number, year: number): (Date | null)[] {
  const date = new Date(year, month, 1);
  return generateMonthGrid(date);
}

export function groupEntriesByDate(entries: FinanceEntry[]): Record<string, FinanceEntry[]> {
  const grouped: Record<string, FinanceEntry[]> = {};

  entries.forEach((entry) => {
    const date = new Date(Number(entry.timestamp) / 1_000_000);
    const dateKey = format(date, 'yyyy-MM-dd');

    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(entry);
  });

  return grouped;
}

export function groupEntriesByDateForMonth(entries: FinanceEntry[]): Record<string, FinanceEntry[]> {
  return groupEntriesByDate(entries);
}

export function getDayIndicators(
  dateKey: string,
  entriesByDate: Record<string, FinanceEntry[]>
): { hasIncome: boolean; hasExpense: boolean } {
  const entries = entriesByDate[dateKey] || [];

  return {
    hasIncome: entries.some((e) => e.entryType === EntryType.income),
    hasExpense: entries.some((e) => e.entryType === EntryType.expense),
  };
}
