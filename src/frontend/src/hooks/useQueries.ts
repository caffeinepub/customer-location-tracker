import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CustomerEntry, CustomerEntryId } from "../backend";
import { useActor } from "./useActor";

export function useListEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<Array<[CustomerEntryId, CustomerEntry]>>({
    queryKey: ["entries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      customerName,
      location,
    }: { customerName: string; location: string }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addCustomerEntry(customerName, location);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}

export function useDeleteEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: CustomerEntryId) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteCustomerEntry(entryId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entries"] });
    },
  });
}
