// File: components/users/user-table.tsx
"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  Row,
} from "@tanstack/react-table";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { columns, User } from "./user-columns";

import {
  Search,
  Plus,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
} from "lucide-react";

export function UserTable() {
  const [data, setData] = React.useState<User[]>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch("/api/user", {
        method: "GET",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch users");
      }

      const json = await res.json();
      const users = (Array.isArray(json) ? json : json.data) as User[];

      setData(users || []);
    } catch (err: unknown) {
      console.error("Error loading users:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err) || "Failed to load users");
      }
      setData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchUsers();

    const handleUserUpdated = (e: Event) => {
      try {
        const detail = (e as CustomEvent)?.detail ?? null;
        if (!detail) return;

        const updatedUser: Partial<User> | null =
          detail.user ?? (detail.updatedUser ? detail.updatedUser : null) ?? null;

        if (updatedUser?.user_id) {
          setData((prev) =>
            prev.map((u) =>
              u.user_id === updatedUser.user_id ? { ...u, ...updatedUser } : u
            )
          );
          return;
        }

        const userId = detail.userId ?? detail.user_id ?? detail.id;
        const isBlocked =
          typeof detail.isBlocked !== "undefined" ? detail.isBlocked : undefined;

        if (!userId) return;

        if (typeof isBlocked !== "undefined") {
          setData((prev) =>
            prev.map((u) => (u.user_id === userId ? { ...u, isBlocked } : u))
          );
        } else {
          fetchUsers();
        }
      } catch (err) {
        console.error("handleUserUpdated error:", err);
      }
    };

    const handleUserDeleted = (e: Event) => {
      try {
        const detail = (e as CustomEvent)?.detail ?? null;
        const userId = detail?.userId ?? detail?.user_id ?? null;
        if (!userId) {
          fetchUsers();
          return;
        }
        setData((prev) => prev.filter((u) => u.user_id !== userId));
      } catch (err) {
        console.error("handleUserDeleted error:", err);
      }
    };

    window.addEventListener("user-updated", handleUserUpdated);
    window.addEventListener("user-deleted", handleUserDeleted);

    return () => {
      window.removeEventListener("user-updated", handleUserUpdated);
      window.removeEventListener("user-deleted", handleUserDeleted);
    };
  }, [fetchUsers]);

  // typed global filter function: matches name, email, phone
  // typed global filter function: matches name, email, phone
  const globalFilterFn = React.useCallback(
    (row: Row<User>, _columnId: string, filterValue: unknown) => {
      const raw = filterValue ?? "";
      const s = String(raw).toLowerCase().trim();
      if (!s) return true;
      const u = row.original as User;
      return !!(
        u.name?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.phone?.toLowerCase().includes(s)
      );
    },
    []
  );
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageIndex: 0, pageSize: 10 },
    },
  });

  return (
    <div className="space-y-4">
      {/* Filters / toolbar (product-like design) */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <div>
              <CardTitle>Users</CardTitle>
              <CardDescription>Search users by name, email, or phone</CardDescription>
            </div>

            <div className="flex gap-2">
              

              <Button
                variant="secondary"
                onClick={() => fetchUsers()}
                disabled={isLoading}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email or phone"
              className="pl-10 h-9"
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-2 text-left align-middle select-none"
                  >
                    {header.isPlaceholder ? null : (
                      <button
                        className="flex items-center gap-2 w-full text-sm font-medium"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        <span className="ml-1">
                          {header.column.getIsSorted() === "asc" ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : header.column.getIsSorted() === "desc" ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronsUpDown className="h-4 w-4 opacity-50" />
                          )}
                        </span>
                      </button>
                    )}
                  </th>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  Loading users...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>
            Showing{" "}
            <strong>
              {table.getState().pagination.pageIndex * table.getState().pagination.pageSize +
                1}
              -
              {Math.min(
                (table.getState().pagination.pageIndex + 1) *
                  table.getState().pagination.pageSize,
                table.getFilteredRowModel().rows.length
              )}{" "}
            </strong>
            of {table.getFilteredRowModel().rows.length || data.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            className="rounded border px-2 py-1 text-sm"
            value={table.getState().pagination.pageSize}
            onChange={(e) => {
              table.setPageSize(Number(e.target.value));
            }}
          >
            {[5, 10, 20, 50].map((s) => (
              <option key={s} value={s}>
                {s} / page
              </option>
            ))}
          </select>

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
    </div>
  );
}
