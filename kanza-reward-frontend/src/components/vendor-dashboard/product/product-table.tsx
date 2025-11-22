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
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

type Product = ColumnProduct & { created_at?: string | number | null }; // inline alias for clarity

export default function ProductTable(): JSX.Element {
  const router = useRouter();
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [openForm, setOpenForm] = useState<boolean>(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [openDelete, setOpenDelete] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  // NEW: details dialog state
  const [openDetails, setOpenDetails] = useState<boolean>(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const columns = useMemo(() => baseColumns as ColumnDef<Product>[], []);

  // Read current user from localStorage (login stored it earlier)
  function getCurrentUser(): { user_id?: string; role?: string; name?: string } | null {
    try {
      const s = typeof window !== "undefined" ? localStorage.getItem("user") : null;
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  }

  async function fetchProducts(): Promise<void> {
    setLoading(true);
    try {
      // fetch all products from backend (we're not changing backend)
      const res = await fetch("/api/products");
      const json = await res.json();
      const all = Array.isArray(json) ? (json as Product[]) : [];

      const currentUser = getCurrentUser();
      if (currentUser?.role === "vendor" && currentUser.user_id) {
        // Client-side filter: keep only products belonging to this vendor
        const filtered = all.filter((p) => p.user_id === currentUser.user_id);
        setData(filtered);
      } else {
        // admin or anonymous: show all
        setData(all);
      }
    } catch (err) {
      console.error("fetchProducts:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Listen for actions, but enforce owner-only edit/delete client-side
  useEffect(() => {
    const onEdit = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      const product = ev.detail.product;
      const currentUser = getCurrentUser();

      // Only allow vendor owner or assume admin (if role !== 'vendor') to edit
      if (currentUser?.role === "vendor" && product.user_id !== currentUser.user_id) {
        // ignore; not owner
        return;
      }

      setEditing(product);
      setOpenForm(true);
    };

    const onDelete = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      const product = ev.detail.product;
      const currentUser = getCurrentUser();

      // Only allow vendor owner or admin to delete
      if (currentUser?.role === "vendor" && product.user_id !== currentUser.user_id) {
        return;
      }

      setDeleting(product);
      setOpenDelete(true);
    };

    const onView = (e: Event) => {
      const ev = e as CustomEvent<{ product: Product }>;
      // Show details modal for any product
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
  }, [router]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // Inline Details dialog UI (no separate file)
  function ProductDetailsDialog({
    open,
    onOpenChange,
    product,
  }: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    product: Product | null;
  }): JSX.Element {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Product details</DialogTitle>
            <DialogDescription>
              Read-only view of product information.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div>
              <h3 className="text-sm font-medium">Name</h3>
              <p className="text-sm">{product?.name ?? "—"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium">Vendor</h3>
              <p className="text-sm">{product?.vendor?.name ?? product?.user_id ?? "—"}</p>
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
              <p className="text-sm">{(() => { const created = product?.created_at; return created ? new Date(created).toLocaleString() : "—"; })()}</p>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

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
            ) : data.length === 0 ? (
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
          fetchProducts();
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
          fetchProducts();
        }}
      />

      {/* Details dialog in same file */}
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
