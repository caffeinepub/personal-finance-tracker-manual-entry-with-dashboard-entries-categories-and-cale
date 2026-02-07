import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from '@/hooks/useActor';
import { EntryType, Status, type FinanceEntry } from '@/backend';

export function useFinanceData() {
  const { actor, isFetching } = useActor();

  const entriesQuery = useQuery<FinanceEntry[]>({
    queryKey: ['entries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEntries();
    },
    enabled: !!actor && !isFetching,
  });

  const currentMoneyQuery = useQuery<bigint>({
    queryKey: ['currentMoney'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCurrentMoney();
    },
    enabled: !!actor && !isFetching,
  });

  const savingsQuery = useQuery<bigint>({
    queryKey: ['savings'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getSavings();
    },
    enabled: !!actor && !isFetching,
  });

  const recurringTemplatesQuery = useQuery<FinanceEntry[]>({
    queryKey: ['recurringTemplates'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRecurringTemplates();
    },
    enabled: !!actor && !isFetching,
  });

  return {
    entries: entriesQuery.data || [],
    currentMoney: Number(currentMoneyQuery.data || BigInt(0)) / 100,
    savings: Number(savingsQuery.data || BigInt(0)) / 100,
    recurringTemplates: recurringTemplatesQuery.data || [],
    isLoading: entriesQuery.isLoading || currentMoneyQuery.isLoading || savingsQuery.isLoading,
  };
}

export function useAddEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      entryType: EntryType;
      amount: bigint;
      category: string;
      note: string;
      timestamp: bigint;
      status: Status;
      isRecurring: boolean;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addEntry(
        params.entryType,
        params.amount,
        params.category,
        params.note,
        params.timestamp,
        params.status,
        params.isRecurring
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
      queryClient.invalidateQueries({ queryKey: ['recurringTemplates'] });
    },
  });
}

export function useUpdateEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      entryType: EntryType;
      amount: bigint;
      category: string;
      note: string;
      timestamp: bigint;
      status: Status;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.updateEntry(
        params.id,
        params.entryType,
        params.amount,
        params.category,
        params.note,
        params.timestamp,
        params.status
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
    },
  });
}

export function useDeleteEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteEntry(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
    },
  });
}

export function useUpdateCurrentMoney() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not initialized');
      const amountInCents = BigInt(Math.round(amount * 100));
      return actor.updateCurrentMoney(amountInCents);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentMoney'] });
    },
  });
}

export function useUpdateSavings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      if (!actor) throw new Error('Actor not initialized');
      const amountInCents = BigInt(Math.round(amount * 100));
      return actor.updateSavings(amountInCents);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings'] });
    },
  });
}
