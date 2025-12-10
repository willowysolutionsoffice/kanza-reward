// File: components/products/product-table.tsx
import React, { useEffect, useState } from "react";
import {
  getCoreRowModel,
  useReactTable,
  flexRender,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  SortingState,
  ColumnFiltersState,
  Row,
} from "@tanstack/react-table";
import { Product, makeProductColumns } from "./product-columns";
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Plus, RefreshCw } from "lucide-react";
import ProductFormDialog from "./product-dialogform";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const API_BASE = "https://kanza-reward.onrender.com";

function findFirstArrayIn(obj: unknown): unknown[] | null {
  if (Array.isArray(obj)) return obj;
  if (obj && typeof obj === "object") {
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      const val = (obj as Record<string, unknown>)[key];
      if (Array.isArray(val)) return val;
      if (val && typeof val === "object") {
        const nested = findFirstArrayIn(val);
        if (nested) return nested;
      }
    }
  }
  return null;
}

export default function ProductTable() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [openView, setOpenView] = useState(false);

  // Table state
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  async function fetchProducts() {
    setLoading(true);
    try {
      const url = `${API_BASE}/api/products`;
      console.info("[ProductTable] fetching from:", url);

      const res = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      console.info("[ProductTable] status:", res.status, res.statusText);

      if (res.status === 304) {
        console.info("[ProductTable] got 304 Not Modified");
        const res2 = await fetch(url, {
          method: "GET",
          headers: { "Cache-Control": "no-cache" },
        });
        const raw2 = await res2.text().catch(() => null);
        if (raw2) {
          const parsed2 = JSON.parse(raw2);
          const arr2 = findFirstArrayIn(parsed2);
          if (arr2) {
            setProducts(arr2 as Product[]);
            return;
          }
        }
        setProducts([]);
        return;
      }

      const text = await res.text().catch(() => null);
      if (!text) {
        setProducts([]);
        return;
      }

      const parsed = JSON.parse(text);

      if (Array.isArray(parsed)) {
        setProducts(parsed as Product[]);
        return;
      }

      const keysToCheck = ["data", "products", "items", "result"];
      for (const k of keysToCheck) {
        const maybe = (parsed as Record<string, unknown>)[k];
        if (Array.isArray(maybe)) {
          setProducts(maybe as Product[]);
          return;
        }
      }

      const nested = findFirstArrayIn(parsed);
      if (nested) {
        setProducts(nested as Product[]);
        return;
      }

      setProducts([]);
    } catch (err) {
      console.error("[ProductTable] error:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  const onView = (row: Product) => {
    setViewProduct(row);
    setOpenView(true);
  };

  const onEdit = (row: Product) => {
    setSelected(row);
    setOpenForm(true);
  };

  const onDelete = async (row: Product) => {
    if (!confirm(`Delete product "${row.name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/api/products/${row.product_id}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) throw new Error("Delete failed");
      setProducts((prev) => prev.filter((p) => p.product_id !== row.product_id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete");
    }
  };

  const columns = makeProductColumns({ onView, onEdit, onDelete });

  // typed global filter function — NO `any` used
  const globalFilterFn = (row: Row<Product>, _columnId: string, filterValue: unknown): boolean => {
    const search = String(filterValue ?? "").toLowerCase().trim();
    if (!search) return true;
    const product = row.original;
    const vendor = product.vendor;
    return !!(
      product.name?.toLowerCase().includes(search) ||
      product.address?.toLowerCase().includes(search) ||
      vendor?.name?.toLowerCase().includes(search) ||
      product.upi_id?.toLowerCase().includes(search)
    );
  };

  const table = useReactTable({
    data: products,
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

  const handleSearch = (val: string) => setGlobalFilter(val);

  return (
    <div className="flex flex-col gap-5">
      {/* Filters Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <CardTitle>Filters</CardTitle>
              <CardDescription>
                Search products by name, address, vendor, or UPI ID
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => { setSelected(null); setOpenForm(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                New Product
              </Button>
              <Button
                variant="secondary"
                onClick={fetchProducts}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, address, vendor, or UPI ID"
              className="pl-8"
              value={globalFilter}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Table Card */}
      <Card>
        <CardHeader>
          <CardTitle>All Products</CardTitle>
          <CardDescription>
            A list of all products ({products.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    {loading ? "Loading products..." : "No products found."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Pagination controls */}
          <div className="flex items-center justify-between gap-2 mt-4">
            <div className="text-sm text-muted-foreground">
              Showing{" "}
              <strong>
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                -
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  table.getFilteredRowModel().rows.length || products.length
                )}
              </strong>{" "}
              of {table.getFilteredRowModel().rows.length || products.length}
            </div>

            <div className="flex items-center gap-2">
              {/* <select
                className="rounded border px-2 py-1 text-sm"
                value={table.getState().pagination.pageSize}
                onChange={(e) => table.setPageSize(Number(e.target.value))}
              >
                {[5, 10, 20, 50].map((s) => (
                  <option key={s} value={s}>
                    {s} / page
                  </option>
                ))}
              </select> */}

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
        </CardContent>
      </Card>

      {/* Product Form Dialog */}
      <ProductFormDialog
        open={openForm}
        initialData={selected}
        onClose={() => {
          setOpenForm(false);
          setSelected(null);
        }}
        onSaved={() => {
          setOpenForm(false);
          setSelected(null);
          fetchProducts();
        }}
      />

      {/* Product View Dialog */}
      <Dialog open={openView} onOpenChange={(open) => {
        setOpenView(open);
        if (!open) setViewProduct(null);
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          {viewProduct && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">Name:</span>
                <span className="col-span-2">{viewProduct.name}</span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">Address:</span>
                <span className="col-span-2">{viewProduct.address || "—"}</span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">Vendor:</span>
                <span className="col-span-2">
                  {viewProduct.vendor?.name || "—"}
                </span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">UPI ID:</span>
                <span className="col-span-2">{viewProduct.upi_id || "—"}</span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">Location:</span>
                <span className="col-span-2">
                  {viewProduct.location_lat && viewProduct.location_lng
                    ? `${viewProduct.location_lat}, ${viewProduct.location_lng}`
                    : "—"}
                </span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">QR Code:</span>
                <span className="col-span-2 break-all text-sm">
                  {viewProduct.qr_code || "—"}
                </span>
              </div>
              <div className="grid grid-cols-3 items-start gap-4">
                <span className="font-semibold">Created:</span>
                <span className="col-span-2">
                  {viewProduct.created_at
                    ? new Date(viewProduct.created_at).toLocaleString()
                    : "—"}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
