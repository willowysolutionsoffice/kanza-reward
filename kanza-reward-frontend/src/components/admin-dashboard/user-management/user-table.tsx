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

import { columns, User } from "./user-columns";

export function UserTable() {
  const [data, setData] = React.useState<User[]>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  // fetchUsers is stable (useCallback) so listeners can call it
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

      // Support both: [ ...users ] OR { data: [ ...users ] }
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

  // initial load + event listeners for updates/deletes
  React.useEffect(() => {
    fetchUsers();

    const handleUserUpdated = (e: Event) => {
      try {
        // event.detail can be any shape; support multiple possible payloads:
        // { userId, isBlocked }  OR  { user } (updated user object)
        // The app dispatches: { userId, isBlocked } in your code.
        // Be defensive: parse detail if present.
        
        const detail = (e as CustomEvent)?.detail ?? null;

        if (!detail) return;

        // If the API returned a full user object
        const updatedUser: Partial<User> | null =
          detail.user ??
          (detail.updatedUser ? detail.updatedUser : null) ??
          null;

        if (updatedUser?.user_id) {
          setData((prev) =>
            prev.map((u) => (u.user_id === updatedUser.user_id ? { ...u, ...updatedUser } : u))
          );
          return;
        }

        // Otherwise expect { userId, isBlocked } shape
        const userId = detail.userId ?? detail.user_id ?? detail.id;
        const isBlocked = typeof detail.isBlocked !== "undefined" ? detail.isBlocked : undefined;

        if (!userId) return;

        if (typeof isBlocked !== "undefined") {
          setData((prev) => prev.map((u) => (u.user_id === userId ? { ...u, isBlocked } : u)));
        } else {
          // If only userId provided, it's safer to refetch to get canonical record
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
          // fallback: refetch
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

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const nameColumn = table.getColumn("name");

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">Users</h2>

        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by name..."
            value={(nameColumn?.getFilterValue() as string) ?? ""}
            onChange={(event) => nameColumn?.setFilterValue(event.target.value)}
            className="h-9 w-[200px]"
          />
        </div>
      </div>

      {/* Error message */}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="whitespace-nowrap">
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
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
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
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
        <p className="text-xs text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
        </p>

        <div className="flex items-center gap-2">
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
