import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useFinanceData } from '@/features/finance/queries';
import { useCurrency } from '@/features/currency/useCurrency';
import { computeMonthlyTotals } from '@/features/finance/selectors';
import { EntryType, Status } from '@/backend';
import { format } from 'date-fns';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import MonthSelector from '@/components/MonthSelector';
import IncomeVsExpensesBarChart from '@/components/IncomeVsExpensesBarChart';
import { useMonthScope } from '@/features/finance/useMonthScope';
import { useEnsureRecurringForMonth } from '@/features/finance/useEnsureRecurringForMonth';
import { exportToCSV, exportToExcel } from '@/features/reports/exporters';
import { generateMonthGridForMonth, groupEntriesByDateForMonth } from '@/features/finance/calendarModel';

export default function ReportsPage() {
  const { entries, isLoading } = useFinanceData();
  const { formatCurrency } = useCurrency();
  const { selectedMonth, selectedYear, setSelectedMonth, setSelectedYear } = useMonthScope();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEnsureRecurringForMonth(selectedMonth, selectedYear);

  const monthlyTotals = computeMonthlyTotals(entries, selectedMonth, selectedYear);

  const monthlyEntries = entries.filter((entry) => {
    const entryDate = new Date(Number(entry.timestamp) / 1_000_000);
    return entryDate.getMonth() === selectedMonth && entryDate.getFullYear() === selectedYear;
  });

  const sortedMonthlyEntries = [...monthlyEntries].sort((a, b) => Number(b.timestamp - a.timestamp));

  const monthGrid = generateMonthGridForMonth(selectedMonth, selectedYear);
  const entriesByDate = groupEntriesByDateForMonth(monthlyEntries);

  const handleExportCSV = () => {
    try {
      exportToCSV(sortedMonthlyEntries, selectedMonth, selectedYear);
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
    }
  };

  const handleExportExcel = () => {
    try {
      exportToExcel(sortedMonthlyEntries, selectedMonth, selectedYear);
      toast.success('Excel file exported successfully');
    } catch (error) {
      toast.error('Failed to export Excel file');
    }
  };

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
  };

  const selectedDateKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const selectedDateEntries = selectedDateKey ? entriesByDate[selectedDateKey] || [] : [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1">Monthly financial reports and analytics</p>
        </div>
        <MonthSelector
          value={selectedMonth}
          onChange={setSelectedMonth}
          year={selectedYear}
          onYearChange={setSelectedYear}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">{formatCurrency(monthlyTotals.income)}</div>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">{formatCurrency(monthlyTotals.expenses)}</div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${monthlyTotals.net >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              {formatCurrency(monthlyTotals.net)}
            </div>
          </CardContent>
        </Card>
      </div>

      <IncomeVsExpensesBarChart income={monthlyTotals.income} expenses={monthlyTotals.expenses} />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Monthly Entries</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel} className="gap-2">
                <Download className="h-4 w-4" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {sortedMonthlyEntries.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No entries for this month</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedMonthlyEntries.map((entry) => (
                    <TableRow key={entry.id.toString()}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(Number(entry.timestamp) / 1_000_000), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={entry.entryType === EntryType.income ? 'default' : 'secondary'}>
                          {entry.entryType === EntryType.income ? 'Income' : 'Expense'}
                        </Badge>
                      </TableCell>
                      <TableCell>{entry.category}</TableCell>
                      <TableCell>
                        <Badge variant={entry.status === Status.upcoming ? 'outline' : 'default'}>
                          {entry.status === Status.upcoming ? 'Upcoming' : entry.entryType === EntryType.income ? 'Received' : 'Paid'}
                        </Badge>
                      </TableCell>
                      <TableCell className={`text-right font-medium ${
                        entry.entryType === EntryType.income 
                          ? 'text-green-700 dark:text-green-300' 
                          : 'text-red-700 dark:text-red-300'
                      }`}>
                        {formatCurrency(Number(entry.amount) / 100)}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{entry.note || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
            {monthGrid.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dateKey = format(day, 'yyyy-MM-dd');
              const dayEntries = entriesByDate[dateKey] || [];
              const hasIncome = dayEntries.some((e) => e.entryType === EntryType.income);
              const hasExpense = dayEntries.some((e) => e.entryType === EntryType.expense);

              return (
                <button
                  key={dateKey}
                  onClick={() => handleDayClick(day)}
                  className="aspect-square p-2 rounded-lg border transition-colors hover:bg-accent relative border-border"
                >
                  <div className="text-sm font-medium">{format(day, 'd')}</div>
                  <div className="flex gap-1 justify-center mt-1">
                    {hasIncome && (
                      <div className="w-2 h-2 rounded-full bg-green-500" title="Income" />
                    )}
                    {hasExpense && (
                      <div className="w-2 h-2 rounded-full bg-red-500" title="Expense" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Sheet open={!!selectedDate} onOpenChange={(open) => !open && setSelectedDate(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : ''}
            </SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            {selectedDateEntries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No entries for this date</p>
            ) : (
              selectedDateEntries.map((entry) => (
                <div key={entry.id.toString()} className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={entry.entryType === EntryType.income ? 'default' : 'secondary'}>
                      {entry.entryType === EntryType.income ? 'Income' : 'Expense'}
                    </Badge>
                    <Badge variant={entry.status === Status.upcoming ? 'outline' : 'default'}>
                      {entry.status === Status.upcoming ? 'Upcoming' : entry.entryType === EntryType.income ? 'Received' : 'Paid'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{entry.category}</span>
                    <span className={`font-bold ${
                      entry.entryType === EntryType.income 
                        ? 'text-green-700 dark:text-green-300' 
                        : 'text-red-700 dark:text-red-300'
                    }`}>
                      {formatCurrency(Number(entry.amount) / 100)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-sm text-muted-foreground">{entry.note}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
