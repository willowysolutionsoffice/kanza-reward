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
import { Eye, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Vendor } from "./Api";

const columnHelper = createColumnHelper<Vendor>();

type ColumnOpts = {
  onView: (vendor: Vendor) => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
};

export const makeVendorColumns = ({ onView, onEdit, onDelete }: ColumnOpts) => [
  columnHelper.accessor("name", {
    header: () => "Name",
    cell: info => <span className="font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor("email", {
    header: () => "Email",
    cell: info => <span>{info.getValue()}</span>,
  }),
  columnHelper.accessor("phone", {
    header: () => "Phone",
    cell: info => <span>{info.getValue()}</span>,
  }),
  columnHelper.accessor("address", {
    header: () => "Address",
    cell: info => <span className="truncate max-w-56">{info.getValue() ?? "—"}</span>,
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
    cell: ({ row }: { row: Row<Vendor> }) => {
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
              View details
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

