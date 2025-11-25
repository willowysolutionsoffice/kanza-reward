"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ColumnFiltersState,
  SortingState,
  Row,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Search, Plus, RefreshCw } from "lucide-react";
import { Vendor, ApiResponse, fetchVendors, deleteVendor } from "./Api";
import { makeVendorColumns } from "./vendor-columns";
import VendorFormDialog from "./vendor-dialogform";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Props = {
  initialVendors?: Vendor[];
};

const normalizeVendorList = (payload: ApiResponse<Vendor> | Vendor[] | undefined | null): Vendor[] => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.vendors)) return payload.vendors;
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.vendor) return [payload.vendor];
  return [];
};

const vendorGlobalFilter = (row: Row<Vendor>, _columnId: string, filterValue: unknown): boolean => {
  const term = String(filterValue ?? "").toLowerCase().trim();
  if (!term) return true;
  const vendor = row.original;
  return !!(
    vendor.name?.toLowerCase().includes(term) ||
    vendor.email?.toLowerCase().includes(term) ||
    vendor.phone?.toLowerCase().includes(term) ||
    vendor.address?.toLowerCase().includes(term)
  );
};

export default function VendorTable({ initialVendors = [] }: Props) {
  const [vendors, setVendors] = useState<Vendor[]>(() => initialVendors);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewVendor, setViewVendor] = useState<Vendor | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vendor | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    setVendors(initialVendors);
  }, [initialVendors]);

  const refreshVendors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchVendors();
      const list = normalizeVendorList(res);
      setVendors(list);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load vendors.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialVendors.length === 0) {
      refreshVendors();
    }
  }, [initialVendors.length, refreshVendors]);

  const handleView = useCallback((vendor: Vendor) => {
    setViewVendor(vendor);
    setViewOpen(true);
  }, []);

  const handleEdit = useCallback((vendor: Vendor) => {
    setSelectedVendor(vendor);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback((vendor: Vendor) => {
    setDeleteTarget(vendor);
    setDeleteOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteVendor(deleteTarget.user_id);
      if (res.success === false) {
        throw new Error(res.error || "Failed to delete vendor.");
      }
      setVendors(prev => prev.filter(v => v.user_id !== deleteTarget.user_id));
      setDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete vendor.";
      alert(message);
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget]);

  const columns = useMemo(
    () =>
      makeVendorColumns({
        onView: handleView,
        onEdit: handleEdit,
        onDelete: handleDelete,
      }),
    [handleDelete, handleEdit, handleView]
  );

  const table = useReactTable({
    data: vendors,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: vendorGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageIndex: 0, pageSize: 10 },
    },
  });

  const applySearch = () => {
    setGlobalFilter(searchInput.trim());
  };

  const clearSearch = () => {
    setSearchInput("");
    setGlobalFilter("");
  };

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <CardTitle>Vendor Tools</CardTitle>
              <CardDescription>Search vendors and manage records.</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setSelectedVendor(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Vendor
              </Button>
              <Button variant="secondary" onClick={refreshVendors} disabled={loading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone, or address"
                className="pl-8"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    applySearch();
                  }
                }}
              />
            </div>
            <Button variant="secondary" onClick={applySearch}>
              Search
            </Button>
            <Button variant="ghost" onClick={clearSearch} disabled={!globalFilter && !searchInput}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vendors</CardTitle>
          <CardDescription>A list of all vendors ({vendors.length} total)</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    {loading ? "Loading vendors..." : "No vendors found."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <div className="mt-4 flex items-center justify-between gap-2 text-sm">
            <div className="text-muted-foreground">
              Showing{" "}
              <strong>
                {vendors.length === 0
                  ? 0
                  : table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                -
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  table.getFilteredRowModel().rows.length || vendors.length
                )}
              </strong>{" "}
              of {table.getFilteredRowModel().rows.length || vendors.length}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <VendorFormDialog
        open={formOpen}
        initialData={selectedVendor}
        onClose={() => {
          setFormOpen(false);
          setSelectedVendor(null);
        }}
        onSaved={() => {
          setFormOpen(false);
          setSelectedVendor(null);
          refreshVendors();
        }}
      />

      <Dialog
        open={viewOpen}
        onOpenChange={open => {
          setViewOpen(open);
          if (!open) setViewVendor(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
          </DialogHeader>
          {viewVendor && (
            <div className="grid gap-4 py-2 text-sm">
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Name:</span>
                <span className="col-span-2">{viewVendor.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Email:</span>
                <span className="col-span-2">{viewVendor.email}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Phone:</span>
                <span className="col-span-2">{viewVendor.phone}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Address:</span>
                <span className="col-span-2">{viewVendor.address || "—"}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Wallet balance:</span>
                <span className="col-span-2">{viewVendor.wallet_balance ?? "—"}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Created:</span>
                <span className="col-span-2">
                  {viewVendor.created_at ? new Date(viewVendor.created_at).toLocaleString() : "—"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="font-semibold">Updated:</span>
                <span className="col-span-2">
                  {viewVendor.updated_at ? new Date(viewVendor.updated_at).toLocaleString() : "—"}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteOpen}
        onOpenChange={open => {
          if (!open && !deleting) {
            setDeleteOpen(false);
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vendor</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove vendor{" "}
              <strong>{deleteTarget?.name ?? "this vendor"}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={event => {
                event.preventDefault();
                confirmDelete();
              }}
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

