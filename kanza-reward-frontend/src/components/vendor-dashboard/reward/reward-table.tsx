// reward table.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, RefreshCw, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { createColumns, Reward } from "./reward-columns";
import { RewardDialogForm } from "./reward-dialogueform";
import { RewardDeleteDialog } from "./reward-delete";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://kanza-reward.onrender.com";
const PAGE_SIZE = 10;

export function RewardTable() {
  const [data, setData] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");

  // Search state (product name)
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchRewards = async () => {
    try {
      setLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

      // debug
      // eslint-disable-next-line no-console
      console.log("Fetching rewards from:", `${API_URL}/api/rewards`);

      const response = await fetch(`${API_URL}/api/rewards`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      // eslint-disable-next-line no-console
      console.log("Fetch rewards response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error((errorData as { message?: string }).message ?? "Failed to fetch rewards");
      }

      const result = await response.json();
      // eslint-disable-next-line no-console
      console.log("Rewards data:", result);

      setData(result?.data ?? result ?? []);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching rewards:", error);
      toast.error(error instanceof Error ? error.message : "Failed to load rewards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRewards();
    // run only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = () => {
    setSelectedReward(null);
    setDialogMode("create");
    setDialogOpen(true);
  };

  const handleEdit = (reward: Reward) => {
    setSelectedReward(reward);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  const handleDelete = (reward: Reward) => {
    setSelectedReward(reward);
    setDeleteDialogOpen(true);
  };

  const handleView = (reward: Reward) => {
    setSelectedReward(reward);
    setViewDialogOpen(true);
  };

  const handleSuccess = () => {
    void fetchRewards();
  };

  const columns = createColumns(handleEdit, handleDelete, handleView);

  /**
   * Helper: safely convert unknown/string/number to a number.
   * Keeps TypeScript happy and avoids `any`.
   */
  const toNumber = (val: unknown): number => {
    if (val === null || val === undefined) return 0;
    if (typeof val === "number" && Number.isFinite(val)) return val;
    const n = Number(val);
    return Number.isNaN(n) ? 0 : n;
  };

  /**
   * If your API returns limit_amount/percentage as strings, normalize them here
   * into numeric fields (limit_amount_num / percentage_num) so sorting can use numeric values.
   * We do NOT mutate the original Reward type; we add typed derived fields.
   */
  type NormalizedReward = Reward & {
    limit_amount_num: number;
    percentage_num: number;
  };

  const normalized = useMemo<NormalizedReward[]>(() => {
    return data.map((r) => ({
      ...r,
      limit_amount_num: toNumber((r as unknown as Record<string, unknown>).limit_amount),
      percentage_num: toNumber((r as unknown as Record<string, unknown>).percentage),
    }));
  }, [data]);

  // product-name search (use product.name — do not use product.title)
  const filteredBySearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return normalized;

    return normalized.filter((r) => {
      const productName =
        (r.product && (r.product.name ?? "")) || "";
      return String(productName).toLowerCase().includes(q);
    });
  }, [normalized, searchQuery]);

  // --- Table setup with pagination & sorting ---
  const table = useReactTable({
    data: filteredBySearch,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
      pagination: {
        pageIndex: 0,
        pageSize: PAGE_SIZE,
      },
    },
  });

  // reset page when search changes
  useEffect(() => {
    table.setPageIndex(0);
  }, [searchQuery, table]);

  // clamp pageIndex if data shrinks
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filteredBySearch.length / PAGE_SIZE));
    if (table.getState().pagination.pageIndex >= totalPages) {
      table.setPageIndex(Math.max(0, totalPages - 1));
    }
  }, [filteredBySearch.length, table]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Reward Management</CardTitle>
              <CardDescription>
                Manage reward configurations for your products
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => {
                  void fetchRewards();
                }}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
              <Button onClick={handleCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Add Reward
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search Filter */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {/* Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        const canSort = header.column.getCanSort();
                        const sortState = header.column.getIsSorted();
                        return (
                          <TableHead key={header.id}>
                            {header.isPlaceholder ? null : (
                              <div
                                className={`flex items-center gap-2 ${
                                  canSort ? "cursor-pointer select-none" : ""
                                }`}
                                onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                              >
                                <span>
                                  {flexRender(header.column.columnDef.header, header.getContext())}
                                </span>

                                {canSort ? (
                                  <span className="ml-1">
                                    {sortState === "asc" ? (
                                      <ArrowUp className="h-3 w-3" />
                                    ) : sortState === "desc" ? (
                                      <ArrowDown className="h-3 w-3" />
                                    ) : (
                                      <ArrowUpDown className="h-3 w-3 opacity-50" />
                                    )}
                                  </span>
                                ) : null}
                              </div>
                            )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index}>
                        {Array.from({ length: 5 }).map((_, cellIndex) => (
                          <TableCell key={cellIndex}>
                            <Skeleton className="h-6 w-full" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center">
                        No rewards found. Create your first reward configuration.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {!loading && table.getRowModel().rows?.length > 0 && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing{" "}
                  {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}{" "}
                  to{" "}
                  {Math.min(
                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                    filteredBySearch.length
                  )}{" "}
                  of {filteredBySearch.length} rewards
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <RewardDialogForm open={dialogOpen} onOpenChange={setDialogOpen} reward={selectedReward} mode={dialogMode} onSuccess={handleSuccess} />

      {/* Delete Dialog */}
      <RewardDeleteDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} reward={selectedReward} onSuccess={handleSuccess} />

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Reward Details</DialogTitle>
            <DialogDescription>View complete reward configuration</DialogDescription>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Product Name</div>
                <div className="text-lg font-semibold">{selectedReward.product.name}</div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-muted-foreground">Location</div>
                <div>{selectedReward.product.address || "N/A"}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Limit Amount</div>
                  <div className="text-lg font-semibold">
                    ₹{toNumber((selectedReward as unknown as Record<string, unknown>).limit_amount).toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Reward Percentage</div>
                  <div className="text-lg font-semibold">
                    {toNumber((selectedReward as unknown as Record<string, unknown>).percentage).toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Created At</div>
                  <div className="text-sm">{new Date(selectedReward.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">Last Updated</div>
                  <div className="text-sm">{new Date(selectedReward.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
