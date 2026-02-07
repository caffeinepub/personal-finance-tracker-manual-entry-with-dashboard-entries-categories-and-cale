import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useFinanceData, useUpdateCurrentMoney, useUpdateSavings } from '@/features/finance/queries';
import { computeMonthlyTotals, computeUpcomingIncome, computeUpcomingExpenses, computeNetBalance } from '@/features/finance/selectors';
import { useCurrency } from '@/features/currency/useCurrency';
import { Wallet, PiggyBank, TrendingUp, TrendingDown, DollarSign, Edit, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useNavigate } from '@tanstack/react-router';
import MonthSelector from '@/components/MonthSelector';
import BalanceBreakdown from '@/components/BalanceBreakdown';
import UpcomingAlerts from '@/components/UpcomingAlerts';
import { useMonthScope } from '@/features/finance/useMonthScope';
import { useEnsureRecurringForMonth } from '@/features/finance/useEnsureRecurringForMonth';
import { Status } from '@/backend';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { entries, currentMoney, savings, isLoading } = useFinanceData();
  const updateCurrentMoney = useUpdateCurrentMoney();
  const updateSavings = useUpdateSavings();
  const { formatCurrency } = useCurrency();
  const { selectedMonth, selectedYear, setSelectedMonth, setSelectedYear } = useMonthScope();

  useEnsureRecurringForMonth(selectedMonth, selectedYear);

  const [currentMoneyDialogOpen, setCurrentMoneyDialogOpen] = useState(false);
  const [savingsDialogOpen, setSavingsDialogOpen] = useState(false);
  const [currentMoneyInput, setCurrentMoneyInput] = useState('');
  const [savingsInput, setSavingsInput] = useState('');

  const monthlyTotals = computeMonthlyTotals(entries, selectedMonth, selectedYear);
  const allTimeUpcomingIncome = computeUpcomingIncome(entries.filter(e => e.status === Status.upcoming));
  const allTimeUpcomingExpenses = computeUpcomingExpenses(entries.filter(e => e.status === Status.upcoming));
  const netBalance = computeNetBalance(currentMoney, savings, allTimeUpcomingIncome, allTimeUpcomingExpenses);

  const handleUpdateCurrentMoney = () => {
    const amount = parseFloat(currentMoneyInput);
    if (isNaN(amount)) {
      toast.error('Please enter a valid amount');
      return;
    }
    updateCurrentMoney.mutate(amount, {
      onSuccess: () => {
        toast.success('Current money updated');
        setCurrentMoneyDialogOpen(false);
        setCurrentMoneyInput('');
      },
      onError: () => {
        toast.error('Failed to update current money');
      },
    });
  };

  const handleUpdateSavings = () => {
    const amount = parseFloat(savingsInput);
    if (isNaN(amount)) {
      toast.error('Please enter a valid amount');
      return;
    }
    updateSavings.mutate(amount, {
      onSuccess: () => {
        toast.success('Savings updated');
        setSavingsDialogOpen(false);
        setSavingsInput('');
      },
      onError: () => {
        toast.error('Failed to update savings');
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your financial status</p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => navigate({ to: '/entries/add', search: { type: 'income' } })}
          >
            <Plus className="h-4 w-4" />
            Quick Add Income
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => navigate({ to: '/entries/add', search: { type: 'expense' } })}
          >
            <Plus className="h-4 w-4" />
            Quick Add Expense
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-xl font-semibold">Monthly Overview</h2>
            <MonthSelector
              value={selectedMonth}
              onChange={setSelectedMonth}
              year={selectedYear}
              onYearChange={setSelectedYear}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-green-200 dark:border-green-900/50 bg-green-50/50 dark:bg-green-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-700 dark:text-green-300">{formatCurrency(monthlyTotals.income)}</div>
                <p className="text-xs text-muted-foreground mt-1">Paid/received this month</p>
              </CardContent>
            </Card>

            <Card className="border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-700 dark:text-red-300">{formatCurrency(monthlyTotals.expenses)}</div>
                <p className="text-xs text-muted-foreground mt-1">Paid this month</p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Net</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${monthlyTotals.net >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                  {formatCurrency(monthlyTotals.net)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Income minus expenses</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">All-Time Overview</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="relative">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Money</CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(currentMoney)}</div>
                <Dialog open={currentMoneyDialogOpen} onOpenChange={setCurrentMoneyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="mt-2 h-8 gap-1 text-xs">
                      <Edit className="h-3 w-3" />
                      Update
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Update Current Money</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentMoney">Amount</Label>
                        <Input
                          id="currentMoney"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={currentMoneyInput}
                          onChange={(e) => setCurrentMoneyInput(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setCurrentMoneyDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleUpdateCurrentMoney} disabled={updateCurrentMoney.isPending}>
                        {updateCurrentMoney.isPending ? 'Updating...' : 'Update'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="relative">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Savings</CardTitle>
                <PiggyBank className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(savings)}</div>
                <Dialog open={savingsDialogOpen} onOpenChange={setSavingsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="mt-2 h-8 gap-1 text-xs">
                      <Edit className="h-3 w-3" />
                      Update
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Update Savings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="savings">Amount</Label>
                        <Input
                          id="savings"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={savingsInput}
                          onChange={(e) => setSavingsInput(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setSavingsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleUpdateSavings} disabled={updateSavings.isPending}>
                        {updateSavings.isPending ? 'Updating...' : 'Update'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 lg:col-span-1 border-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                  {formatCurrency(netBalance)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Current + Savings + Upcoming</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <BalanceBreakdown
            currentMoney={currentMoney}
            savings={savings}
            upcomingIncome={allTimeUpcomingIncome}
            upcomingExpenses={allTimeUpcomingExpenses}
            formatCurrency={formatCurrency}
          />
          <UpcomingAlerts entries={entries} formatCurrency={formatCurrency} />
        </div>
      </div>
    </div>
  );
}
