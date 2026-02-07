import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFinanceData } from '@/features/finance/queries';
import { computeCategoryTotals, computeCategoryUpcoming } from '@/features/finance/categoryAggregations';
import { useCurrency } from '@/features/currency/useCurrency';
import { CATEGORY_OPTIONS } from '@/features/finance/categoryOptions';
import { Dumbbell, Utensils, Plane, GraduationCap, AlertCircle, User } from 'lucide-react';

const categoryIcons = {
  Gym: Dumbbell,
  Food: Utensils,
  Travel: Plane,
  Study: GraduationCap,
  Emergency: AlertCircle,
  Personal: User,
};

export default function CategoriesPage() {
  const { entries, isLoading } = useFinanceData();
  const { formatCurrency } = useCurrency();

  const categoryTotals = computeCategoryTotals(entries);
  const categoryUpcoming = computeCategoryUpcoming(entries);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <p className="text-muted-foreground mt-1">Overview of spending by category</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_OPTIONS.map((category) => {
          const Icon = categoryIcons[category as keyof typeof categoryIcons];
          const total = categoryTotals[category] || 0;
          const upcoming = categoryUpcoming[category] || 0;

          return (
            <Card key={category}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{category}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(total)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total spent
                </p>
                {upcoming > 0 && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    Upcoming: {formatCurrency(upcoming)}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
