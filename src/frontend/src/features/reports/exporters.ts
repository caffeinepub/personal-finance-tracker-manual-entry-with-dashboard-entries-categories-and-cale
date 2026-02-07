import { type FinanceEntry, EntryType, Status } from '@/backend';
import { format } from 'date-fns';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function exportToCSV(entries: FinanceEntry[], month: number, year: number) {
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Status', 'Notes'];
  const rows = entries.map((entry) => [
    format(new Date(Number(entry.timestamp) / 1_000_000), 'yyyy-MM-dd'),
    entry.entryType === EntryType.income ? 'Income' : 'Expense',
    entry.category,
    (Number(entry.amount) / 100).toFixed(2),
    entry.status === Status.upcoming ? 'Upcoming' : entry.entryType === EntryType.income ? 'Received' : 'Paid',
    entry.note || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `finance-report-${MONTHS[month]}-${year}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcel(entries: FinanceEntry[], month: number, year: number) {
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Status', 'Notes'];
  const rows = entries.map((entry) => [
    format(new Date(Number(entry.timestamp) / 1_000_000), 'yyyy-MM-dd'),
    entry.entryType === EntryType.income ? 'Income' : 'Expense',
    entry.category,
    (Number(entry.amount) / 100).toFixed(2),
    entry.status === Status.upcoming ? 'Upcoming' : entry.entryType === EntryType.income ? 'Received' : 'Paid',
    entry.note || '',
  ]);

  const worksheet = [headers, ...rows];
  const csv = worksheet.map((row) => row.join('\t')).join('\n');

  const blob = new Blob([csv], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `finance-report-${MONTHS[month]}-${year}.xls`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
