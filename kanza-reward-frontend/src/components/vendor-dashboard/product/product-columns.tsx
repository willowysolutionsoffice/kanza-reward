// components/products/product-columns.tsx
"use client";

import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";

export interface Product {
  product_id: string;
  user_id?: string | null;
  name: string;
  address?: string | null;
  upi_id?: string | null;
  qr_code?: string | null;
  location_lat?: string | null;
  location_lng?: string | null;
  distance_km?: number | null;
  vendor?: { user_id?: string; name?: string };
}

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: (info) => info.getValue() as string,
  },
  {
    accessorFn: (row) => row.vendor?.name ?? "—",
    id: "vendor",
    header: "Vendor",
    cell: (info) => info.getValue() as string,
  },
  {
    accessorKey: "upi_id",
    header: "UPI ID",
    cell: (info) => info.getValue() ?? "—",
  },
  {
    accessorKey: "address",
    header: "Address",
    cell: (info) => info.getValue() ?? "—",
  },
//   {
//     accessorKey: "distance_km",
//     header: "Distance (km)",
//     cell: (info) => {
//       const v = info.getValue() as number | undefined;
//       return v === undefined ? "—" : String(v);
//     },
//   },
  {
    id: "actions",
    header: "actions",
    cell: ({ row }) => {
      const product = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open actions">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              onSelect={() =>
                window.dispatchEvent(
                  new CustomEvent("product:edit", { detail: { product } })
                )
              }
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>

            <DropdownMenuItem
              onSelect={() =>
                window.dispatchEvent(
                  new CustomEvent("product:delete", { detail: { product } })
                )
              }
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>

            <DropdownMenuItem
              onSelect={() =>
                window.dispatchEvent(
                  new CustomEvent("product:view", { detail: { product } })
                )
              }
            >
              <Eye className="w-4 h-4 mr-2" />
              View details
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
