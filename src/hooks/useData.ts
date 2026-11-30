import { useCallback, useEffect } from 'react';
import {
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import type { RowOf, TableName } from '@/types/db';
import { store } from '@/lib/store';

export function useTable<T extends TableName>(table: T): UseQueryResult<Array<RowOf<T>>> {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['table', table, store.mode],
    queryFn: () => store.list(table),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const unsubscribe = store.subscribe(table, () => {
      void queryClient.invalidateQueries({ queryKey: ['table', table] });
    });
    return unsubscribe;
  }, [queryClient, table]);

  return query;
}

export function useTableActions<T extends TableName>(table: T) {
  const queryClient = useQueryClient();

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['table', table] });
  }, [queryClient, table]);

  const insert = useCallback(
    async (values: Partial<RowOf<T>> & { id?: string }) => {
      const row = await store.insert(table, values);
      invalidate();
      return row;
    },
    [invalidate, table],
  );

  const update = useCallback(
    async (id: string, patch: Partial<RowOf<T>>) => {
      const row = await store.update(table, id, patch);
      invalidate();
      return row;
    },
    [invalidate, table],
  );

  const remove = useCallback(
    async (id: string) => {
      await store.remove(table, id);
      invalidate();
    },
    [invalidate, table],
  );

  return { insert, update, remove, invalidate };
}

export function useLookups() {
  const users = useTable('users');
  const teams = useTable('teams');
  const projects = useTable('projects');
  const tasks = useTable('tasks');

  return { users, teams, projects, tasks };
}
