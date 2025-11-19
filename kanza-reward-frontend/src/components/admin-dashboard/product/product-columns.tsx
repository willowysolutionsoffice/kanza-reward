// File: components/products/columns.tsx
import React from "react";
import { createColumnHelper, Row } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Eye, Pencil, Trash2 } from "lucide-react";

export type Product = {
  product_id: string;
  user_id?: string | null;
  name: string;
  address?: string | null;
  upi_id?: string | null;
  qr_code?: string | null;
  location_lat?: string | null;
  location_lng?: string | null;
  vendor?: { user_id?: string; name?: string } | null;
  distance_km?: number | null;
  created_at?: string | null;
};

const columnHelper = createColumnHelper<Product>();

export function makeProductColumns(opts: {
  onView: (row: Product) => void;
  onEdit: (row: Product) => void;
  onDelete: (row: Product) => void;
}) {
  const { onView, onEdit, onDelete } = opts;

  return [
    columnHelper.accessor("name", {
      header: () => "Name",
      cell: info => <span className="font-medium">{info.getValue()}</span>,
    }),

    columnHelper.accessor(row => row.vendor?.name ?? "—", {
      id: "vendor",
      header: () => "Vendor",
      cell: info => <span>{info.getValue()}</span>,
    }),

    columnHelper.accessor("address", {
      header: () => "Address",
      cell: info => <span className="truncate max-w-56">{info.getValue() ?? "—"}</span>,
    }),

    columnHelper.accessor("upi_id", {
      header: () => "UPI ID",
      cell: info => <span>{info.getValue() ?? "—"}</span>,
    }),

    columnHelper.accessor("created_at", {
      header: () => "Created",
      cell: info => (
        <span>
          {info.getValue() ? new Date(String(info.getValue())).toLocaleString() : "—"}
        </span>
      ),
    }),

    columnHelper.display({
      id: "actions",
      header: () => "Actions",
      cell: ({ row }: { row: Row<Product> }) => {
        const data = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onView(data)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(data)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(data)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }),
  ];
}