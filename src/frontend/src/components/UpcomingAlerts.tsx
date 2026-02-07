import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';
import { type FinanceEntry } from '@/backend';
import { getUpcomingAlerts } from '@/features/finance/upcomingAlerts';

interface UpcomingAlertsProps {
  entries: FinanceEntry[];
  formatCurrency: (amount: number) => string;
}

export default function UpcomingAlerts({ entries, formatCurrency }: UpcomingAlertsProps) {
  const alerts = getUpcomingAlerts(entries);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          Upcoming Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No upcoming payments in the next 7 days</p>
        ) : (
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {alert.daysUntil === 0 ? 'Today' : alert.daysUntil === 1 ? 'Tomorrow' : `${alert.daysUntil} days`}
                  </Badge>
                  <span className="text-sm">{alert.category}</span>
                </div>
                <span className="text-sm font-medium">{formatCurrency(alert.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
