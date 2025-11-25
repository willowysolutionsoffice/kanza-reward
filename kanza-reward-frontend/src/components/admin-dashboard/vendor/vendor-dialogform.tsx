"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Vendor, createVendor, updateVendor } from "./Api";

type Props = {
  open: boolean;
  initialData?: Vendor | null;
  onClose: () => void;
  onSaved: () => void;
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  address: string;
  password: string;
};

const emptyForm: FormState = {
  name: "",
  email: "",
  phone: "",
  address: "",
  password: "",
};

export default function VendorFormDialog({ open, initialData, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setForm({
        name: initialData.name ?? "",
        email: initialData.email ?? "",
        phone: initialData.phone ?? "",
        address: initialData.address ?? "",
        password: "",
      });
    } else {
      setForm(emptyForm);
    }
    setError(null);
  }, [initialData, open]);

  const handleChange = <T extends keyof FormState>(key: T, value: FormState[T]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      setError("Name, email, and phone are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!initialData && form.password.trim().length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (initialData) {
        const res = await updateVendor(initialData.user_id, {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          address: form.address.trim() || undefined,
        });

        if (!res.success) {
          setError(res.error || res.message || "Failed to update vendor.");
          return;
        }
      } else {
        const res = await createVendor({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          password: form.password.trim(),
          address: form.address.trim() || undefined,
        });

        if (!res.success) {
          setError(res.error || res.message || "Failed to create vendor.");
          return;
        }
      }
      onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save vendor.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={val => { if (!val) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Vendor" : "New Vendor"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3">
          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={e => handleChange("name", e.target.value)} required />
          </div>

          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={e => handleChange("email", e.target.value)}
              required
            />
          </div>

          <div>
            <Label>Phone</Label>
            <Input value={form.phone} onChange={e => handleChange("phone", e.target.value)} required />
          </div>

          <div>
            <Label>Address</Label>
            <Input value={form.address} onChange={e => handleChange("address", e.target.value)} />
          </div>

          {!initialData && (
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={form.password}
                onChange={e => handleChange("password", e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>
          )}
        </div>

        <DialogFooter className="mt-4">
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

