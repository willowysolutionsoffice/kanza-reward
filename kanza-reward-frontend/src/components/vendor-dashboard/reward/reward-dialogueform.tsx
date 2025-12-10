"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Reward } from "./reward-columns";

const formSchema = z.object({
  product_id: z.string().min(1, "Please select a product"),
  limit_amount: z
    .string()
    .min(1, "Limit amount is required")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Limit amount must be greater than 0",
    }),
  percentage: z
    .string()
    .min(1, "Percentage is required")
    .refine(
      (val) =>
        !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100,
      {
        message: "Percentage must be between 0 and 100",
      }
    ),
});

interface Product {
  product_id: string;
  name: string;
  address: string;
}

interface RewardDialogFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reward: Reward | null;
  mode: "create" | "edit";
  onSuccess: () => void;
}

// API Base URL - fallback to localhost if env var not set
const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://kanza-reward.onrender.com";

export function RewardDialogForm({
  open,
  onOpenChange,
  reward,
  mode,
  onSuccess,
}: RewardDialogFormProps) {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      product_id: "",
      limit_amount: "",
      percentage: "",
    },
  });

  // Fetch available products for create mode
  useEffect(() => {
    if (open && mode === "create") {
      fetchProducts();
    }
  }, [open, mode]);

  // Populate form when editing
  useEffect(() => {
    if (reward && mode === "edit") {
      form.reset({
        product_id: reward.product_id,
        limit_amount: reward.limit_amount,
        percentage: reward.percentage,
      });
    } else {
      form.reset({
        product_id: "",
        limit_amount: "",
        percentage: "",
      });
    }
  }, [reward, mode, form]);

  const fetchProducts = async () => {
  try {
    setLoadingProducts(true);
    const token = localStorage.getItem("token");

    // Debug logs
    console.log("API_URL:", API_URL);
    console.log("Full URL:", `${API_URL}/api/rewards/products`);
    console.log("Token exists:", !!token);
    console.log("Token preview:", token?.substring(0, 30) + "...");

    const response = await fetch(`${API_URL}/api/rewards/products`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("Response status:", response.status);
    const data = await response.json();
    console.log("Response data:", data);

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch products");
    }

    setProducts(data.data || []);
  } catch (error) {
    console.error("Error fetching products:", error);
    toast.error(
      error instanceof Error ? error.message : "Failed to load products"
    );
  } finally {
    setLoadingProducts(false);
  }
};

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const url =
        mode === "create"
          ? `${API_URL}/api/rewards`
          : `${API_URL}/api/rewards/${reward?.reward_id}`;

      const method = mode === "create" ? "POST" : "PUT";

      const body =
        mode === "create"
          ? values
          : {
              limit_amount: values.limit_amount,
              percentage: values.percentage,
            };

      console.log("Submitting to:", url);
      console.log("Method:", method);
      console.log("Body:", body);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      console.log("Submit response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to save reward");
      }

      toast.success(
        mode === "create"
          ? "Reward created successfully"
          : "Reward updated successfully"
      );
      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      console.error("Error saving reward:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save reward"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Reward" : "Edit Reward"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a new reward configuration for your product"
              : "Update the reward configuration"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {mode === "create" && (
              <FormField
                control={form.control}
                name="product_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={loadingProducts}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a product" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {products.length === 0 ? (
                          <div className="p-2 text-sm text-muted-foreground">
                            {loadingProducts
                              ? "Loading products..."
                              : "No products available"}
                          </div>
                        ) : (
                          products.map((product) => (
                            <SelectItem
                              key={product.product_id}
                              value={product.product_id}
                            >
                              <div>
                                <div className="font-medium">{product.name}</div>
                                {product.address && (
                                  <div className="text-xs text-muted-foreground">
                                    {product.address}
                                  </div>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the product for this reward
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {mode === "edit" && reward && (
              <div className="rounded-lg border p-3 bg-muted/50">
                <div className="text-sm font-medium">Product</div>
                <div className="text-sm text-muted-foreground">
                  {reward.product.name}
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="limit_amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Limit Amount (₹)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="1000.00"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Maximum transaction amount for reward calculation
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="percentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reward Percentage (%)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="5.00"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Reward percentage (0-100)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === "create" ? "Create Reward" : "Update Reward"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}