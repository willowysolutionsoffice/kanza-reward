// components/products/product-table.tsx
"use client";

import React, { JSX, useEffect, useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { columns as baseColumns, Product as ColumnProduct } from "./product-columns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import ProductDialogForm from "./product-dialogform";
import DeleteProductDialog from "./delete-product";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

type Product = ColumnProduct & { created_at?: string | number | null };

const PAGE_SIZE = 10;

export default function ProductTable(): JSX.Element {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [openForm, setOpenForm] = useState<boolean>(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [openDelete, setOpenDelete] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const [openDetails, setOpenDetails] = useState<boolean>(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [pageIndex, setPageIndex] = useState<number>(0);

  const columns = useMemo(() => baseColumns as ColumnDef<Product>[], [baseColumns]);

  // Safe typed current user reader
  function getCurrentUser(): { user_id?: string; role?: string; name?: string } | null {
    try {
      if (typeof window === "undefined") return null;
      const s = localStorage.getItem("user");
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  }

  // Fetch products once
  async function fetchProducts(): Promise<void> {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const json = await res.json();
      const all = Array.isArray(json) ? (json as Product[]) : [];

      const currentUser = getCurrentUser();
      if (currentUser?.role === "vendor" && currentUser.user_id) {
        const filteredByVendor = all.filter((p) => p.user_id === currentUser.user_id);
        setData(filteredByVendor);
      } else {
        setData(all);
      }
    } catch (error) {
      // keep console statement for debugging; acceptable in most ESLint configs
      // if you want to remove it, replace with a noop.
      // eslint-disable-next-line no-console
      console.error("fetchProducts error:", error);
      setData([]);
    } finally {
      setLoading(false);
      setPageIndex(0);
    }
  }

  useEffect(() => {
    void fetchProducts();
    // fetchProducts intentionally run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Register global custom events once
  useEffect(() => {
    const onEdit = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      const product = ev.detail.product;
      const currentUser = getCurrentUser();

      if (currentUser?.role === "vendor" && product.user_id !== currentUser.user_id) {
        return;
      }

      setEditing(product);
      setOpenForm(true);
    };

    const onDelete = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      const product = ev.detail.product;
      const currentUser = getCurrentUser();

      if (currentUser?.role === "vendor" && product.user_id !== currentUser.user_id) {
        return;
      }

      setDeleting(product);
      setOpenDelete(true);
    };

    const onView = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      setDetailProduct(ev.detail.product);
      setOpenDetails(true);
    };

    window.addEventListener("product:edit", onEdit);
    window.addEventListener("product:delete", onDelete);
    window.addEventListener("product:view", onView);

    return () => {
      window.removeEventListener("product:edit", onEdit);
      window.removeEventListener("product:delete", onDelete);
      window.removeEventListener("product:view", onView);
    };
  }, []);

  // Robust search: handles vendor as object, string, or missing
  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return data;

    return data.filter((p) => {
      let vendorText = "";
      if (typeof p.vendor === "string") {
        vendorText = p.vendor;
      } else if (p.vendor && typeof p.vendor === "object") {
        const vendorObj = p.vendor as { user_id?: string; name?: string };
        vendorText = vendorObj.name ?? vendorObj.user_id ?? "";
      } else {
        vendorText = p.user_id ?? "";
      }

      const fields = [
        p.name ?? "",
        vendorText,
        p.address ?? "",
        p.upi_id ?? "",
        p.qr_code ?? "",
        p.user_id ?? "",
      ]
        .map((f) => String(f).toLowerCase())
        .join(" ");

      return fields.includes(query);
    });
  }, [data, searchQuery]);

  // Pagination computations
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  useEffect(() => {
    if (pageIndex >= totalPages) {
      setPageIndex(Math.max(0, totalPages - 1));
    }
  }, [pageIndex, totalPages]);

  const pageData = useMemo(() => {
    const start = pageIndex * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, pageIndex]);

  const table = useReactTable({
    data: pageData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Details dialog component (defined inside to access Product type)
  function ProductDetailsDialog({
    open,
    onOpenChange,
    product,
  }: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    product: Product | null;
  }): JSX.Element {
    const createdText = (() => {
      const created = product?.created_at;
      return created ? new Date(created).toLocaleString() : "—";
    })();

    const vendorLabel =
      typeof product?.vendor === "string"
        ? product.vendor
        : product?.vendor?.name ?? product?.user_id ?? "—";

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Product details</DialogTitle>
            <DialogDescription>Read-only view of product information.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div>
              <h3 className="text-sm font-medium">Name</h3>
              <p className="text-sm">{product?.name ?? "—"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium">Vendor</h3>
              <p className="text-sm">{vendorLabel}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium">Address</h3>
              <p className="text-sm">{product?.address ?? "—"}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <h3 className="text-sm font-medium">UPI ID</h3>
                <p className="text-sm">{product?.upi_id ?? "—"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium">QR Code / Key</h3>
                <p className="text-sm break-all">{product?.qr_code ?? "—"}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <h3 className="text-sm font-medium">Latitude</h3>
                <p className="text-sm">{product?.location_lat ?? "—"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium">Longitude</h3>
                <p className="text-sm">{product?.location_lng ?? "—"}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium">Distance (km)</h3>
              <p className="text-sm">{product?.distance_km ?? "—"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium">Created at</h3>
              <p className="text-sm">{createdText}</p>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // typed change handler for the Input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(e.currentTarget.value);
    setPageIndex(0);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">Products</h2>
        <Button
          onClick={() => {
            setEditing(null);
            setOpenForm(true);
          }}
        >
          Add Product
        </Button>
      </div>

      {/* Search only */}
      <div className="mb-4 flex items-center gap-2">
        <Input
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search product, address"
          aria-label="Search products"
        />
        <div className="ml-auto text-sm text-muted-foreground">
          {loading ? "Loading..." : `${totalItems} result${totalItems === 1 ? "" : "s"}`}
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length}>Loading...</TableCell>
              </TableRow>
            ) : pageData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>No products found.</TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Simple Pagination (Prev / Next + indicator) */}
      <div className="flex items-center justify-between mt-3">
        <div className="text-sm">
          Page {pageIndex + 1} of {totalPages}
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setPageIndex((p) => Math.max(0, p - 1))} disabled={pageIndex === 0}>
            Prev
          </Button>
          <Button
            onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
            disabled={pageIndex >= totalPages - 1}
          >
            Next 
          </Button>
        </div>
      </div>

      <ProductDialogForm
        open={openForm}
        onOpenChange={(v) => {
          setOpenForm(v);
          if (!v) setEditing(null);
        }}
        initialData={editing}
        onSaved={() => {
          setOpenForm(false);
          setEditing(null);
          void fetchProducts();
        }}
      />

      <DeleteProductDialog
        open={openDelete}
        onOpenChange={(v) => {
          setOpenDelete(v);
          if (!v) setDeleting(null);
        }}
        product={deleting}
        onDeleted={() => {
          setOpenDelete(false);
          setDeleting(null);
          void fetchProducts();
        }}
      />

      <ProductDetailsDialog
        open={openDetails}
        onOpenChange={(v) => {
          setOpenDetails(v);
          if (!v) setDetailProduct(null);
        }}
        product={detailProduct}
      />
    </div>
  );
}
