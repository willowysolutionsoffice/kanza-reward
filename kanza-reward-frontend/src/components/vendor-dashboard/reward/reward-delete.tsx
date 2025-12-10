"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Reward } from "./reward-columns";

// Add API URL constant
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://kanza-reward.onrender.com";

interface RewardDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: Reward | null;
  onSuccess: () => void;
}

export function RewardDeleteDialog({
  open,
  onOpenChange,
  reward,
  onSuccess,
}: RewardDeleteDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!reward) return;

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      console.log("Deleting reward:", `${API_URL}/api/rewards/${reward.reward_id}`);

      const response = await fetch(
        `${API_URL}/api/rewards/${reward.reward_id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      console.log("Delete response:", data);

      if (!response.ok) {
        // Check if it's a safeguard error
        if (data.safeguard) {
          toast.error(data.message, {
            description: "This reward has existing transactions and cannot be deleted.",
            duration: 5000,
          });
        } else {
          throw new Error(data.message || "Failed to delete reward");
        }
        return;
      }

      toast.success("Reward deleted successfully");
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error deleting reward:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete reward"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-destructive/10 p-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <AlertDialogTitle>Delete Reward</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-2">
            <p>
              Are you sure you want to delete this reward configuration?
            </p>
            {reward && (
              <div className="rounded-lg border p-3 bg-muted/50 space-y-1">
                <div className="font-medium text-foreground">
                  {reward.product.name}
                </div>
                <div className="text-sm">
                  Limit: ₹{parseFloat(reward.limit_amount).toFixed(2)} | 
                  Reward: {parseFloat(reward.percentage).toFixed(2)}%
                </div>
              </div>
            )}
            <p className="text-destructive font-medium">
              This action cannot be undone.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleDelete();
            }}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete Reward
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}