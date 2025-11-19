
// "use client";

// import React, { useEffect, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Product } from "./product-columns"; // adjust path if needed

// // declare global window prop for typed access (move to global.d.ts for project-wide)
// declare global {
//   interface Window {
//     __CURRENT_USER_ID?: string;
//   }
// }

// type Props = {
//   open: boolean;
//   initialData?: Product | null;
//   onClose: () => void;
//   onSaved?: () => void;
// };

// type FormState = {
//   name: string;
//   address: string;
//   upi_id: string;
//   qr_code: string;
//   location_lat: string;
//   location_lng: string;
// };

// type ApiError = {
//   error?: string;
//   message?: string;
// };

// function isApiError(obj: unknown): obj is ApiError {
//   return (
//     typeof obj === "object" &&
//     obj !== null &&
//     (("error" in obj && (obj as Record<string, unknown>)["error"] !== undefined) ||
//       ("message" in obj && (obj as Record<string, unknown>)["message"] !== undefined))
//   );
// }

// export default function ProductFormDialog({
//   open,
//   initialData,
//   onClose,
//   onSaved,
// }: Props) {
//   const [form, setForm] = useState<FormState>({
//     name: "",
//     address: "",
//     upi_id: "",
//     qr_code: "",
//     location_lat: "",
//     location_lng: "",
//   });
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (initialData) {
//       setForm({
//         name: initialData.name ?? "",
//         address: initialData.address ?? "",
//         upi_id: initialData.upi_id ?? "",
//         qr_code: initialData.qr_code ?? "",
//         location_lat: initialData.location_lat ?? "",
//         location_lng: initialData.location_lng ?? "",
//       });
//     } else {
//       setForm({
//         name: "",
//         address: "",
//         upi_id: "",
//         qr_code: "",
//         location_lat: "",
//         location_lng: "",
//       });
//     }
//   }, [initialData, open]);

//   const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) =>
//     setForm((prev) => ({ ...prev, [key]: value }));

//   const isValidLatLng = (lat?: string, lng?: string) => {
//     if (!lat && !lng) return true; // optional pair
//     const nlat = Number(lat);
//     const nlng = Number(lng);
//     if (Number.isNaN(nlat) || Number.isNaN(nlng)) return false;
//     return nlat >= -90 && nlat <= 90 && nlng >= -180 && nlng <= 180;
//   };

//   const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
//     e?.preventDefault();

//     const nameTrim = form.name.trim();
//     if (!nameTrim) {
//       window.alert("Name is required");
//       return;
//     }

//     if (!isValidLatLng(form.location_lat, form.location_lng)) {
//       window.alert("Latitude/Longitude are invalid numbers");
//       return;
//     }

//     setSaving(true);
//     try {
//       const payload = {
//         name: nameTrim,
//         address: form.address || null,
//         upi_id: form.upi_id || null,
//         qr_code: form.qr_code || null,
//         location_lat: form.location_lat === "" ? null : form.location_lat,
//         location_lng: form.location_lng === "" ? null : form.location_lng,
//       };

//       let res: Response;
//       if (initialData) {
//         res = await fetch(`/api/products/${initialData.product_id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//       } else {
//         const user_id = window.__CURRENT_USER_ID ?? null;
//         if (!user_id) {
//           window.alert(
//             "Cannot create product: missing current user id. Provide user_id in payload."
//           );
//           setSaving(false);
//           return;
//         }
//         res = await fetch(`/api/products`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ ...payload, user_id }),
//         });
//       }

//       if (!res.ok) {
//         const parsed = await res.json().catch(() => null);
//         let message = `HTTP ${res.status} ${res.statusText}`;
//         if (isApiError(parsed)) {
//           message = parsed.error ?? parsed.message ?? message;
//         } else if (typeof parsed === "string") {
//           message = parsed;
//         }
//         throw new Error(message);
//       }

//       onSaved?.();
//     } catch (err: unknown) {
//       const msg = err instanceof Error ? err.message : String(err);
//       console.error("Save failed:", msg);
//       window.alert(`Save failed: ${msg}`);
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={(val) => { if (!val) onClose(); }}>
//       <DialogContent className="sm:max-w-lg">
//         <DialogHeader>
//           <DialogTitle>{initialData ? "Edit Product" : "New Product"}</DialogTitle>
//         </DialogHeader>

//         <form onSubmit={handleSubmit} className="grid gap-3">
//           <div>
//             <Label>Name</Label>
//             <Input
//               value={form.name}
//               onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                 handleChange("name", e.target.value)
//               }
//               required
//             />
//           </div>

//           <div>
//             <Label>Address</Label>
//             <Input
//               value={form.address}
//               onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                 handleChange("address", e.target.value)
//               }
//             />
//           </div>

//           <div>
//             <Label>UPI ID</Label>
//             <Input
//               value={form.upi_id}
//               onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                 handleChange("upi_id", e.target.value)
//               }
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-2">
//             <div>
//               <Label>Latitude</Label>
//               <Input
//                 value={form.location_lat}
//                 onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                   handleChange("location_lat", e.target.value)
//                 }
//                 inputMode="decimal"
//               />
//             </div>
//             <div>
//               <Label>Longitude</Label>
//               <Input
//                 value={form.location_lng}
//                 onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                   handleChange("location_lng", e.target.value)
//                 }
//                 inputMode="decimal"
//               />
//             </div>
//           </div>

//           <div>
//             <Label>QR Code (URL or key)</Label>
//             <Input
//               value={form.qr_code}
//               onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
//                 handleChange("qr_code", e.target.value)
//               }
//             />
//           </div>

//           <DialogFooter>
//             <div className="flex gap-2 ml-auto">
//               <Button variant="ghost" type="button" onClick={onClose}>
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={saving}>
//                 {saving ? "Saving..." : "Save"}
//               </Button>
//             </div>
//           </DialogFooter>
//         </form>
//       </DialogContent>
//     </Dialog>
//   );
// }
"use client";

import React, { useEffect, useState } from "react";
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
import { Product } from "./product-columns";

declare global {
  interface Window {
    __CURRENT_USER_ID?: string;
  }
}

type Props = {
  open: boolean;
  initialData?: Product | null;
  onClose: () => void;
  onSaved?: () => void;
};

interface Vendor {
  user_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
}

// type VendorsApiResponse = {
//   message?: string;
//   count?: number;
//   vendors?: Vendor[];
// };

type FormState = {
  name: string;
  address: string;
  upi_id: string;
  qr_code: string;
  location_lat: string;
  location_lng: string;
  vendor_id: string;
};

type ApiError = {
  error?: string;
  message?: string;
}

function isApiError(x: unknown): x is ApiError {
  return typeof x === "object" && x !== null && (
    typeof (x as ApiError).error === "string" ||
    typeof (x as ApiError).message === "string"
  );
}

function extractVendorIdFromProduct(p?: Product | null): string {
  if (!p) return "";
  const record = p as Record<string, unknown>;
  const vendorField = record["vendor"];
  if (typeof vendorField === "string") return vendorField;
  if (typeof vendorField === "object" && vendorField !== null) {
    const v = vendorField as Record<string, unknown>;
    const maybeId = v["user_id"] ?? v["id"] ?? v["userId"];
    if (typeof maybeId === "string") return maybeId;
  }
  const maybeDirect = record["vendor_id"] ?? record["user_id"] ?? record["owner_id"];
  if (typeof maybeDirect === "string") return maybeDirect;
  return "";
}

function extractVendorFromProduct(p?: Product | null): Vendor | undefined {
  if (!p) return undefined;
  const record = p as Record<string, unknown>;
  const id = extractVendorIdFromProduct(p);
  const name = typeof record["vendorName"] === "string"
    ? record["vendorName"] as string
    : typeof record["vendor_name"] === "string"
    ? record["vendor_name"] as string
    : typeof (record["vendor"] && (record["vendor"] as Record<string, unknown>)["name"]) === "string"
    ? (record["vendor"] as Record<string, unknown>)["name"] as string
    : null;
  const email = typeof (record["vendor"] && (record["vendor"] as Record<string, unknown>)["email"]) === "string"
    ? (record["vendor"] as Record<string, unknown>)["email"] as string
    : null;
  if (!id) return undefined;
  return { user_id: id, name, email, phone: null };
}

function extractProductIdFromProduct(p?: Product | null): string | undefined {
  if (!p) return undefined;
  const record = p as Record<string, unknown>;
  const candidates = ["product_id", "productId", "id"];
  for (const k of candidates) {
    const v = record[k];
    if (typeof v === "string") return v;
  }
  return undefined;
}

export default function ProductFormDialog({
  open,
  initialData,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState<FormState>({
    name: "",
    address: "",
    upi_id: "",
    qr_code: "",
    location_lat: "",
    location_lng: "",
    vendor_id: "",
  });

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [vendorsLoading, setVendorsLoading] = useState(false);
  const [vendorsError, setVendorsError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // init form from initialData (for edit)
  useEffect(() => {
    if (!open) return;
    if (initialData) {
      const record = initialData as Record<string, unknown>;
      setForm({
        name: (record["name"] as string) ?? "",
        address: (record["address"] as string) ?? "",
        upi_id: (record["upi_id"] as string) ?? "",
        qr_code: (record["qr_code"] as string) ?? "",
        location_lat: (record["location_lat"] as string) ?? "",
        location_lng: (record["location_lng"] as string) ?? "",
        vendor_id: extractVendorIdFromProduct(initialData),
      });
    } else {
      setForm({
        name: "",
        address: "",
        upi_id: "",
        qr_code: "",
        location_lat: "",
        location_lng: "",
        vendor_id: "",
      });
    }
  }, [initialData, open]);

  // load vendors
  useEffect(() => {
    if (!open) return;

    const abort = new AbortController();

    const load = async () => {
      setVendorsLoading(true);
      setVendorsError(null);

      try {
        console.log("Fetching vendors from /api/vendors...");
        const res = await fetch("/api/vendors", { 
          signal: abort.signal,
          credentials: 'include',
        });

        console.log("Response status:", res.status, res.statusText);

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          console.error("Response error body:", text);
          
          let parsed: Record<string, unknown> | undefined;
          try {
            parsed = text ? JSON.parse(text) : undefined;
          } catch {
            parsed = undefined;
          }

          const serverMsg = parsed && (parsed.error || parsed.message) 
            ? String(parsed.error ?? parsed.message) 
            : text || `HTTP ${res.status}`;
          
          throw new Error(serverMsg);
        }

        const body = await res.json();
        console.log("Vendors API response:", body);

        // Handle different response formats
        let vendorsList: Vendor[] = [];
        
        if (Array.isArray(body)) {
          // Direct array response
          vendorsList = body;
        } else if (body && typeof body === "object") {
          // Object with vendors property
          if (Array.isArray(body.vendors)) {
            vendorsList = body.vendors;
          } else if (Array.isArray(body.data)) {
            vendorsList = body.data;
          }
        }

        console.log("Parsed vendors list:", vendorsList);
        setVendors(vendorsList);

        if (vendorsList.length === 0) {
          console.warn("No vendors returned from API");
        }

      } catch (err) {
        // Don't process if aborted
        if (abort.signal.aborted) {
          console.log("Fetch was aborted");
          return;
        }

        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error("Failed to load vendors:", errorMessage);
        setVendorsError(errorMessage);

        // Fallback for edit mode
        const vendorFromProduct = extractVendorFromProduct(initialData);
        if (vendorFromProduct) {
          console.log("Using fallback vendor from product:", vendorFromProduct);
          setVendors([vendorFromProduct]);
          setVendorsError(null);
        } else {
          setVendors([]);
        }
      } finally {
        setVendorsLoading(false);
      }
    };

    load();
    
    return () => {
      abort.abort();
    };
  }, [open, initialData]);

  const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const isValidLatLng = (lat?: string, lng?: string) => {
    if (!lat && !lng) return true;
    const nlat = Number(lat);
    const nlng = Number(lng);
    if (Number.isNaN(nlat) || Number.isNaN(nlng)) return false;
    return nlat >= -90 && nlat <= 90 && nlng >= -180 && nlng <= 180;
  };

  const handleSubmit = async () => {
    const nameTrim = form.name.trim();
    if (!nameTrim) {
      window.alert("Name is required");
      return;
    }

    if (!isValidLatLng(form.location_lat, form.location_lng)) {
      window.alert("Latitude/Longitude are invalid numbers");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: nameTrim,
        address: form.address || null,
        upi_id: form.upi_id || null,
        qr_code: form.qr_code || null,
        location_lat: form.location_lat === "" ? null : form.location_lat,
        location_lng: form.location_lng === "" ? null : form.location_lng,
      };

      if (form.vendor_id) {
        payload.vendor_id = form.vendor_id;
      }

      let res: Response;
      if (initialData) {
        const productId = extractProductIdFromProduct(initialData);
        if (!productId) {
          window.alert("Product id not found on initial data; cannot update.");
          setSaving(false);
          return;
        }

        if (!payload.vendor_id) {
          const existingVendor = extractVendorIdFromProduct(initialData);
          if (existingVendor) payload.vendor_id = existingVendor;
        }

        res = await fetch(`/api/products/${productId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        const currentUserId = window.__CURRENT_USER_ID;
        if (!payload.vendor_id) {
          if (!currentUserId) {
            window.alert("No vendor selected and no logged-in user id found.");
            setSaving(false);
            return;
          }
          payload.user_id = currentUserId;
        } else {
          payload.user_id = payload.vendor_id;
        }

        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const parsed = await res.json().catch(() => null);
        let message = `HTTP ${res.status} ${res.statusText}`;
        if (isApiError(parsed)) message = parsed.error ?? parsed.message ?? message;
        throw new Error(message);
      }

      onSaved?.();
    } catch (error) {
      if (error instanceof Error) {
        window.alert(`Save failed: ${error.message}`);
        console.error("Save failed:", error);
      } else {
        window.alert(`Save failed: ${String(error)}`);
        console.error("Save failed:", error);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Product" : "New Product"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-3">
          <div>
            <Label>Name</Label>
            <Input
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
          </div>

          <div>
            <Label>Vendor</Label>
            <div>
              {vendorsLoading ? (
                <div className="text-sm text-blue-600 py-2">Loading vendors...</div>
              ) : vendorsError ? (
                <div className="space-y-2">
                  <div className="text-sm text-red-600 p-2 bg-red-50 rounded border border-red-200">
                    Failed to load vendors: {vendorsError}
                  </div>
                  {vendors.length > 0 && (
                    <select
                      className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={form.vendor_id}
                      onChange={(e) => handleChange("vendor_id", e.target.value)}
                    >
                      <option value="">— Select vendor (optional) —</option>
                      {vendors.map((v) => (
                        <option key={v.user_id} value={v.user_id}>
                          {v.name ? `${v.name} (${v.email ?? ""})` : v.email ?? v.user_id}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : vendors.length === 0 ? (
                <div className="text-sm text-yellow-700 p-2 bg-yellow-50 rounded border border-yellow-200">
                  No vendors found in the system.
                </div>
              ) : (
                <select
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={form.vendor_id}
                  onChange={(e) => handleChange("vendor_id", e.target.value)}
                >
                  <option value="">— Select vendor (optional) —</option>
                  {vendors.map((v) => (
                    <option key={v.user_id} value={v.user_id}>
                      {v.name ? `${v.name}${v.email ? ` (${v.email})` : ''}` : v.email ?? v.user_id}
                    </option>
                  ))}
                </select>
              )}
              <p className="text-xs text-gray-600 mt-1">
                {!initialData && "If you don't choose a vendor, the current user will be used."}
              </p>
            </div>
          </div>

          <div>
            <Label>Address</Label>
            <Input
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
            />
          </div>

          <div>
            <Label>UPI ID</Label>
            <Input
              value={form.upi_id}
              onChange={(e) => handleChange("upi_id", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Latitude</Label>
              <Input
                value={form.location_lat}
                onChange={(e) => handleChange("location_lat", e.target.value)}
                inputMode="decimal"
                placeholder="e.g. 10.0261"
              />
            </div>
            <div>
              <Label>Longitude</Label>
              <Input
                value={form.location_lng}
                onChange={(e) => handleChange("location_lng", e.target.value)}
                inputMode="decimal"
                placeholder="e.g. 76.3125"
              />
            </div>
          </div>

          <div>
            <Label>QR Code (URL or key)</Label>
            <Input
              value={form.qr_code}
              onChange={(e) => handleChange("qr_code", e.target.value)}
            />
          </div>

          <DialogFooter>
            <div className="flex gap-2 ml-auto">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}