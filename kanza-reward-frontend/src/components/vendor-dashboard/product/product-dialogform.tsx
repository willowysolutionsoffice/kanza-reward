// components/products/product-dialog-form.tsx
"use client";

import React, { JSX, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface Product {
  product_id: string;
  user_id?: string | null;
  name: string;
  address?: string | null;
  upi_id?: string | null;
  qr_code?: string | null;
  location_lat?: string | null;
  location_lng?: string | null;
}

type FormState = {
  name: string;
  address: string;
  upi_id: string;
  qr_code: string;
  location_lat: string;
  location_lng: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: Product | null;
  onSaved?: () => void;
};

function getCurrentUser(): { user_id?: string; role?: string; name?: string } | null {
  try {
    const s = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export default function ProductDialogForm({
  open,
  onOpenChange,
  initialData,
  onSaved,
}: Props): JSX.Element {
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [form, setForm] = useState<FormState>({
    name: "",
    address: "",
    upi_id: "",
    qr_code: "",
    location_lat: "",
    location_lng: "",
  });

  useEffect(() => {
    setForm({
      name: initialData?.name ?? "",
      address: initialData?.address ?? "",
      upi_id: initialData?.upi_id ?? "",
      qr_code: initialData?.qr_code ?? "",
      location_lat: initialData?.location_lat ?? "",
      location_lng: initialData?.location_lng ?? "",
    });
    setError("");
  }, [initialData, open]);

  const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const currentUser = getCurrentUser();

      const payload = {
        name: form.name,
        address: form.address || null,
        upi_id: form.upi_id || null,
        qr_code: form.qr_code || null,
        location_lat: form.location_lat === "" ? null : form.location_lat,
        location_lng: form.location_lng === "" ? null : form.location_lng,
        // include vendor id from logged-in user (frontend-only responsibility)
        ...(currentUser?.user_id ? { user_id: currentUser.user_id } : {}),
      };

      const url = initialData ? `/api/products/${initialData.product_id}` : "/api/products";
      const method: "POST" | "PUT" = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error ?? json?.message ?? "Save failed");
      }

      onSaved?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const currentUser = getCurrentUser();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit product" : "Add product"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Vendor</Label>
            <div className="text-sm text-muted-foreground">
              {currentUser?.name ?? "Logged-in vendor"} {/* read-only display */}
            </div>
          </div>

          <div>
            <Label>Product name</Label>
            <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
          </div>

          <div>
            <Label>Address</Label>
            <Textarea value={form.address} onChange={(e) => handleChange("address", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>UPI ID</Label>
              <Input value={form.upi_id} onChange={(e) => handleChange("upi_id", e.target.value)} />
            </div>
            <div>
              <Label>QR code (URL/key)</Label>
              <Input value={form.qr_code} onChange={(e) => handleChange("qr_code", e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Latitude</Label>
              <Input value={form.location_lat} onChange={(e) => handleChange("location_lat", e.target.value)} />
            </div>
            <div>
              <Label>Longitude</Label>
              <Input value={form.location_lng} onChange={(e) => handleChange("location_lng", e.target.value)} />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : initialData ? "Save changes" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
