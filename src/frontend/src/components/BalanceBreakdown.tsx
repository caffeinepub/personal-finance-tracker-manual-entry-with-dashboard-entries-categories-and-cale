import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface BalanceBreakdownProps {
  currentMoney: number;
  savings: number;
  upcomingIncome: number;
  upcomingExpenses: number;
  formatCurrency: (amount: number) => string;
}

export default function BalanceBreakdown({
  currentMoney,
  savings,
  upcomingIncome,
  upcomingExpenses,
  formatCurrency,
}: BalanceBreakdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-3">
          <CollapsibleTrigger className="flex items-center justify-between w-full hover:opacity-80 transition-opacity">
            <CardTitle className="text-base font-medium">Balance Breakdown</CardTitle>
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="space-y-3 pt-0">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Current Money</span>
              <span className="font-medium">{formatCurrency(currentMoney)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Savings</span>
              <span className="font-medium">{formatCurrency(savings)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Upcoming Income</span>
              <span className="font-medium text-green-700 dark:text-green-300">{formatCurrency(upcomingIncome)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Upcoming Expenses</span>
              <span className="font-medium text-red-700 dark:text-red-300">{formatCurrency(upcomingExpenses)}</span>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
