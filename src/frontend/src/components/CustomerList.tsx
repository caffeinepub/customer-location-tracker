import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Map as MapIcon,
  MapPinned,
  Search,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { CustomerEntryId } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteEntry, useListEntries } from "../hooks/useQueries";

const PAGE_SIZE = 8;

function formatDate(ns: bigint) {
  const ms = Number(ns / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function mapsUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export default function CustomerList() {
  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: entries = [], isLoading } = useListEntries();
  const deleteEntry = useDeleteEntry();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      ([, e]) =>
        e.customerName.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q),
    );
  }, [entries, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  async function handleDelete(entryId: CustomerEntryId) {
    setDeletingId(entryId);
    try {
      await deleteEntry.mutateAsync(entryId);
      toast.success("Entry deleted.");
    } catch {
      toast.error("Failed to delete entry.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card className="shadow-card border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <MapPinned className="w-4 h-4 text-primary" />
          Saved Customer Locations
        </CardTitle>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name or location..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 text-sm h-9"
            data-ocid="locations.search_input"
          />
        </div>
      </CardHeader>

      <CardContent className="px-0 pb-0">
        {isLoading ? (
          <div
            className="flex items-center justify-center py-12 gap-2 text-muted-foreground"
            data-ocid="locations.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Loading...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-12 gap-3 text-center px-4"
            data-ocid="locations.empty_state"
          >
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <MapPinned className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm text-foreground">
                {search ? "No results found" : "No locations yet"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {search
                  ? "Try a different search term."
                  : "Add your first customer location using the form."}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div
              className="hidden sm:block overflow-x-auto"
              data-ocid="locations.table"
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground w-10">
                      #
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                      Customer Name
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                      Location
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">
                      Date Added
                    </th>
                    {isLoggedIn && (
                      <th className="px-4 py-2.5 text-center text-xs font-semibold text-muted-foreground w-16">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {paged.map(([id, entry], idx) => {
                      const rowNum = (currentPage - 1) * PAGE_SIZE + idx + 1;
                      const ocidIdx = idx + 1;
                      return (
                        <motion.tr
                          key={id.toString()}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                          data-ocid={`locations.item.${ocidIdx}`}
                        >
                          <td className="px-4 py-3 text-muted-foreground text-xs">
                            {rowNum}
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground">
                            {entry.customerName}
                          </td>
                          <td className="px-4 py-3 max-w-[180px] truncate">
                            <a
                              href={mapsUrl(entry.location)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-primary hover:underline"
                            >
                              <MapIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{entry.location}</span>
                            </a>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                            {formatDate(entry.createdAt)}
                          </td>
                          {isLoggedIn && (
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleDelete(id)}
                                disabled={deletingId === id}
                                className="w-7 h-7 inline-flex items-center justify-center rounded text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                                data-ocid={`locations.delete_button.${ocidIdx}`}
                              >
                                {deletingId === id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </td>
                          )}
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="sm:hidden flex flex-col divide-y divide-border">
              <AnimatePresence initial={false}>
                {paged.map(([id, entry], idx) => {
                  const rowNum = (currentPage - 1) * PAGE_SIZE + idx + 1;
                  const ocidIdx = idx + 1;
                  return (
                    <motion.div
                      key={id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start justify-between px-4 py-3 gap-3"
                      data-ocid={`locations.item.${ocidIdx}`}
                    >
                      <div className="flex gap-3 items-start min-w-0">
                        <span className="w-6 h-6 mt-0.5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {rowNum}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {entry.customerName}
                          </p>
                          <a
                            href={mapsUrl(entry.location)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline mt-0.5"
                          >
                            <MapIcon className="w-3 h-3 shrink-0" />
                            <span className="text-xs truncate">
                              {entry.location}
                            </span>
                          </a>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {formatDate(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                      {isLoggedIn && (
                        <button
                          type="button"
                          onClick={() => handleDelete(id)}
                          disabled={deletingId === id}
                          className="w-8 h-8 shrink-0 flex items-center justify-center rounded text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                          data-ocid={`locations.delete_button.${ocidIdx}`}
                        >
                          {deletingId === id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <span className="text-xs text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="h-7 w-7 p-0"
                    data-ocid="locations.pagination_prev"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="h-7 w-7 p-0"
                    data-ocid="locations.pagination_next"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
