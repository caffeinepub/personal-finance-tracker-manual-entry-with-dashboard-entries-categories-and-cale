import { Link, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useFinanceData, useDeleteEntry } from '@/features/finance/queries';
import { useCurrency } from '@/features/currency/useCurrency';
import { EntryType, Status } from '@/backend';
import { format } from 'date-fns';
import { Edit, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function EntriesPage() {
  const navigate = useNavigate();
  const { entries, isLoading } = useFinanceData();
  const deleteEntry = useDeleteEntry();
  const { formatCurrency } = useCurrency();

  const handleDelete = (id: bigint) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteEntry.mutate(id, {
        onSuccess: () => {
          toast.success('Entry deleted successfully');
        },
        onError: () => {
          toast.error('Failed to delete entry');
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const sortedEntries = [...entries].sort((a, b) => Number(b.timestamp - a.timestamp));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Entries</h1>
          <p className="text-muted-foreground mt-1">Manage all your financial entries</p>
        </div>
        <Link to="/entries/add">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Entry
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedEntries.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No entries yet. Start by adding your first entry.</p>
              <Link to="/entries/add">
                <Button>Add Entry</Button>
              </Link>
            </div>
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
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedEntries.map((entry) => (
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
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate({ to: '/entries/edit/$id', params: { id: entry.id.toString() } })}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(entry.id)}
                            disabled={deleteEntry.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
