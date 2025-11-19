"use client";

import React from "react";
import { useRouter } from "next/navigation";

interface Vendor {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  role?: string;
  created_at?: string;
}

interface Props {
  vendor: Vendor;
}

const VendorCard: React.FC<Props> = ({ vendor }) => {
  const router = useRouter();

  const deleteVendor = async () => {
    const confirmDelete = confirm("Are you sure you want to delete this vendor?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://localhost:5000/api/vendor/${vendor.user_id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || "Failed to delete vendor");
        return;
      }

      router.push("/dashboard/vendor");
      router.refresh();
    } catch (error) {
      console.error("Error deleting vendor:", error);
      alert("Failed to delete vendor. Please try again.");
    }
  };

  return (
    <div className="p-6 border shadow-lg rounded-lg bg-white max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-3">{vendor.name}</h2>

      <p><strong>Email:</strong> {vendor.email}</p>
      <p><strong>Phone:</strong> {vendor.phone}</p>
      <p><strong>Address:</strong> {vendor.address}</p>
      <p><strong>Role:</strong> {vendor.role}</p>
      <p>
        <strong>Created:</strong>{" "}
        {vendor.created_at ? new Date(vendor.created_at).toLocaleString() : ""}
      </p>

      {/* ACTION BUTTONS */}
      <div className="mt-6 flex gap-4">
        <button
          onClick={() => router.push(`/dashboard/vendor/edit/${vendor.user_id}`)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Edit Vendor
        </button>

        <button
          onClick={deleteVendor}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Delete Vendor
        </button>

        <button
          onClick={() => router.push("/dashboard/vendor")}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default VendorCard;
