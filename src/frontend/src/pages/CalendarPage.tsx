import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFinanceData } from '@/features/finance/queries';
import { useCurrency } from '@/features/currency/useCurrency';
import { generateMonthGrid, groupEntriesByDate, getDayIndicators } from '@/features/finance/calendarModel';
import { EntryType, Status } from '@/backend';
import { format, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function CalendarPage() {
  const { entries, isLoading } = useFinanceData();
  const { formatCurrency } = useCurrency();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthGrid = generateMonthGrid(currentDate);
  const entriesByDate = groupEntriesByDate(entries);

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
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

  const today = new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
        <p className="text-muted-foreground mt-1">View your entries by date</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{format(currentDate, 'MMMM yyyy')}</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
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
              const { hasIncome, hasExpense } = getDayIndicators(dateKey, entriesByDate);
              const isToday = isSameDay(day, today);

              return (
                <button
                  key={dateKey}
                  onClick={() => handleDayClick(day)}
                  className={`aspect-square p-2 rounded-lg border transition-colors hover:bg-accent relative ${
                    isToday ? 'border-primary border-2 bg-primary/5' : 'border-border'
                  }`}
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
