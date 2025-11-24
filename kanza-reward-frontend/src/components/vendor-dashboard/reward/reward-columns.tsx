"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export interface Reward {
  reward_id: string;
  product_id: string;
  vendor_id: string;
  limit_amount: string;
  percentage: string;
  created_at: string;
  updated_at: string;
  product: {
    product_id: string;
    name: string;
    address: string;
  };
}

interface ActionsProps {
  reward: Reward;
  onEdit: (reward: Reward) => void;
  onDelete: (reward: Reward) => void;
  onView: (reward: Reward) => void;
}

const Actions = ({ reward, onEdit, onDelete, onView }: ActionsProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onView(reward)}>
          <Eye className="mr-2 h-4 w-4" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(reward)}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onDelete(reward)}
          className="text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const createColumns = (
  onEdit: (reward: Reward) => void,
  onDelete: (reward: Reward) => void,
  onView: (reward: Reward) => void
): ColumnDef<Reward>[] => [
  {
    accessorKey: "product.name",
    header: "Product Name",
    cell: ({ row }) => {
      const productName = row.original.product.name;
      return <div className="font-medium">{productName}</div>;
    },
  },
 
  {
    accessorKey: "limit_amount",
    header: "Limit Amount",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("limit_amount"));
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: "percentage",
    header: "Reward %",
    cell: ({ row }) => {
      const percentage = parseFloat(row.getValue("percentage"));
      return (
        <Badge variant="secondary" className="font-semibold">
          {percentage}%
        </Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return (
        <div className="text-sm text-muted-foreground">
          {date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const reward = row.original;
      return (
        <Actions
          reward={reward}
          onEdit={onEdit}
          onDelete={onDelete}
          onView={onView}
        />
      );
    },
  },
];