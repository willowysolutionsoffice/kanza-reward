"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { fetchVendor, updateVendor, Vendor } from "@/components/admin-dashboard/vendor/Api";

export default function EditVendor() {
  const params = useParams();
  const vendorId = params?.vendorId as string;
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (!vendorId) {
      setError("Vendor ID is missing");
      setLoading(false);
      return;
    }

    const loadVendor = async () => {
      try {
        const result = await fetchVendor(vendorId);
        if (result.success && result.vendor) {
          setVendor(result.vendor);
          setFormData({
            name: result.vendor.name || "",
            email: result.vendor.email || "",
            phone: result.vendor.phone || "",
            address: result.vendor.address ?? "",
          });
        } else {
          setError(result.error || "Failed to load vendor");
        }
      } catch (err) {
        setError("An unexpected error occurred");
        console.error("Error loading vendor:", err);
      } finally {
        setLoading(false);
      }
    };

    loadVendor();
  }, [vendorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    // Validation
    if (!formData.name || !formData.email || !formData.phone) {
      setError("Please fill in all required fields");
      setSaving(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      setSaving(false);
      return;
    }

    try {
      const result = await updateVendor(vendorId, formData);
      
      if (result.success) {
        router.push("/dashboard/vendor");
        router.refresh();
      } else {
        setError(result.error || "Failed to update vendor");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Error updating vendor:", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 max-w-xl mx-auto">
        <p className="text-center">Loading...</p>
      </div>
    );
  }

  if (error && !vendor) {
    return (
      <div className="p-10 max-w-xl mx-auto">
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {error}
        </div>
        <button
          onClick={() => router.push("/dashboard/vendor")}
          className="mt-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Back to Vendors
        </button>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-xl mx-auto">
      <h1 className="text-3xl mb-5 font-bold">Edit Vendor</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            type="text"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Vendor Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            type="email"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="vendor@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Phone *</label>
          <input
            type="tel"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="+1234567890"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <input
            type="text"
            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Vendor Address (Optional)"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        <div className="flex gap-3 mt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/vendor")}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
