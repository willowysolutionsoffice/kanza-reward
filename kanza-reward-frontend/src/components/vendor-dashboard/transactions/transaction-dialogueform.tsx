// FILE: components/transactions/transaction-dialog.tsx
// ============================================
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Transaction } from "@/app/types/transactions";

interface TransactionDialogProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionDialog({
  transaction,
  open,
  onOpenChange,
}: TransactionDialogProps) {
  if (!transaction) return null;

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" => {
    switch (status) {
      case "completed":
        return "default";
      case "pending":
        return "secondary";
      case "failed":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Transaction Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Transaction Info Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Transaction ID
              </p>
              <p className="text-lg font-semibold break-all">
                {transaction.txn_id}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Status</p>
              <Badge variant={getStatusVariant(transaction.status)} className="capitalize">
                {transaction.status}
              </Badge>
            </div>
          </div>

          {/* User & Payment Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">User ID</p>
              <p className="text-base break-all">{transaction.user_id}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Payment Mode
              </p>
              <Badge variant="outline" className="capitalize">
                {transaction.mode}
              </Badge>
            </div>
          </div>

          {/* Amount & Points */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Amount</p>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(transaction.amount)}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Reward Points
              </p>
              <p className="text-2xl font-semibold">
                {transaction.reward_points_earned
                  ? `${Number(transaction.reward_points_earned).toFixed(2)} pts`
                  : "N/A"}
              </p>
            </div>
          </div>

          {/* Timestamp */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Timestamp</p>
            <p className="text-base">{formatDate(transaction.timestamp)}</p>
          </div>

          {/* Station Information */}
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-muted-foreground mb-3">
              Station Information
            </p>
            <div className="bg-muted p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Station Name:</span>
                <span className="text-sm font-medium">
                  {transaction.station.name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Product ID:</span>
                <span className="text-sm font-medium break-all">
                  {transaction.product_id}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">UPI ID:</span>
                <span className="text-sm font-medium">
                  {transaction.station.upi_id}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}