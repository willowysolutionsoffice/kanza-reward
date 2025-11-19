"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserProfileView } from "./user-dialgform";

export type User = {
  user_id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role?: string | null;
  created_at?: string | Date | null;
  // add any other fields you have if needed
};

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const name = row.getValue<string>("name");
      return <span className="font-medium">{name}</span>;
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = row.getValue<string>("email");
      return <span className="text-sm text-muted-foreground">{email}</span>;
    },
  },
  {
    accessorKey: "phone",
    header: "Phone",
    cell: ({ row }) => {
      const phone = row.getValue<string | null>("phone");
      return <span className="text-sm">{phone || "-"}</span>;
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => {
      const role = (row.getValue<string | null>("role") || "user").toString();
      return (
        <Badge variant={role === "admin" ? "destructive" : "outline"}>
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Joined On",
    cell: ({ row }) => {
      const value = row.getValue<string | Date | null>("created_at");
      if (!value) return <span className="text-xs text-muted-foreground">-</span>;

      const date = typeof value === "string" ? new Date(value) : value;
      return (
        <span className="text-xs text-muted-foreground">
          {date.toLocaleDateString()}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original;

      return (
        <Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-8 w-8 p-0"
              >
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              

              {/* Only view for now (no delete / block yet) */}
              <DialogTrigger asChild>
                <DropdownMenuItem>View profile</DropdownMenuItem>
              </DialogTrigger>

              {/* later you can add:
              <DropdownMenuItem className="text-red-600">
                Block user
              </DropdownMenuItem>
              */}
            </DropdownMenuContent>
          </DropdownMenu>

          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>User profile</DialogTitle>
              <DialogDescription>
                Basic details of the selected user.
              </DialogDescription>
            </DialogHeader>

            {/* View-only profile content */}
            <UserProfileView user={user} />
          </DialogContent>
        </Dialog>
      );
    },
  },
];
