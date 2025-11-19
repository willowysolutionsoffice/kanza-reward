"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type UserProfileViewProps = {
  user: {
    user_id: string;
    name: string;
    email: string;
    phone?: string | null;
    address?: string | null;
    role?: string | null;
    created_at?: string | Date | null;
    // you can add more fields here if needed (e.g. wallet, etc.)
  };
};

export function UserProfileView({ user }: UserProfileViewProps) {
  const joinedDate = user.created_at
    ? new Date(user.created_at).toLocaleString()
    : "-";

  const role = user.role || "user";

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-none tracking-tight">
            {user.name || "No name"}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
        </div>
        <Badge variant={role === "admin" ? "destructive" : "outline"}>
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </Badge>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">User ID</p>
          <p className="font-mono break-all text-xs">{user.user_id}</p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Phone</p>
          <p>{user.phone || "-"}</p>
        </div>

        <div className="space-y-1 sm:col-span-2">
          <p className="text-xs font-medium text-muted-foreground">Address</p>
          <p className="whitespace-pre-line">
            {user.address && user.address.trim().length > 0
              ? user.address
              : "-"}
          </p>
        </div>

        <div className="space-y-1 sm:col-span-2">
          <p className="text-xs font-medium text-muted-foreground">Joined on</p>
          <p>{joinedDate}</p>
        </div>
      </div>

      {/* later you can add sections here:
        - Wallet summary
        - Orders / products
        - Rewards
      */}
    </div>
  );
}
