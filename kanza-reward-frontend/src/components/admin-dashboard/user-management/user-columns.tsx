"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  isBlocked?: boolean;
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

  // Optional status column to show Blocked state
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const isBlocked = !!row.original.isBlocked;
      return isBlocked ? (
        <Badge variant="destructive">Blocked</Badge>
      ) : (
        <Badge variant="outline">Active</Badge>
      );
    },
  },

  // Actions column: View (dialog) + Block + Delete
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original;

      const handleBlock = async () => {
        const confirmed = confirm(
          `${user.isBlocked ? "Unblock" : "Block"} ${user.name}?`
        );
        if (!confirmed) return;

        try {
          // Toggle: if user.isBlocked true -> send false, otherwise true
          const newBlockedState = !Boolean(user.isBlocked);

          const res = await fetch(`/api/user/block/${user.user_id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isBlocked: newBlockedState }),
          });

          if (!res.ok) {
            const text = await res.text();
            throw new Error(text || "Failed to update block status");
          }

          const json = await res.json();
          alert(json?.message ?? "Block status updated");

          // notify other parts of the app (parent can listen and refresh)
          window.dispatchEvent(
            new CustomEvent("user-updated", {
              detail: { userId: user.user_id, isBlocked: newBlockedState },
            })
          );
        } catch (err) {
          console.error("handleBlock error:", err);
          alert("Something went wrong while updating block status");
        }
      };

      const handleDelete = async () => {
        const confirmed = confirm(`Permanently delete ${user.name}? This cannot be undone.`);
        if (!confirmed) return;

        try {
          const res = await fetch(`/api/user/${user.user_id}`, {
            method: "DELETE",
          });

          if (!res.ok) {
            const text = await res.text();
            throw new Error(text || "Failed to delete user");
          }

          const json = await res.json();
          alert(json?.message ?? "User deleted");

          // notify parent / other components
          window.dispatchEvent(
            new CustomEvent("user-deleted", { detail: { userId: user.user_id } })
          );
        } catch (err) {
          console.error("handleDelete error:", err);
          alert("Something went wrong while deleting user");
        }
      };

      return (
        <Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              {/* View */}
              <DialogTrigger asChild>
                <DropdownMenuItem>View Profile</DropdownMenuItem>
              </DialogTrigger>

              {/* Block / Unblock */}
              <DropdownMenuItem
                className={user.isBlocked ? "text-green-600" : "text-red-600"}
                onClick={handleBlock}
              >
                {user.isBlocked ? "Unblock User" : "Block User"}
              </DropdownMenuItem>

              {/* Delete */}
              <DropdownMenuItem className="text-red-600" onClick={handleDelete}>
                Delete User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>User Profile</DialogTitle>
              <DialogDescription>Basic details of the selected user.</DialogDescription>
            </DialogHeader>

            <UserProfileView user={user} />
          </DialogContent>
        </Dialog>
      );
    },
  },
];
