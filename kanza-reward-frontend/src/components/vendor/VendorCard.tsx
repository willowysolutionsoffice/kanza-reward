"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVendor, type Vendor } from "@/components/admin-dashboard/vendor/Api";

interface DeleteModalProps {
  isOpen: boolean;
  vendorName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ isOpen, vendorName, onConfirm, onCancel, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 transition">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <h3 className="text-xl font-bold mb-4">Delete Vendor</h3>
        <p className="mb-6 text-gray-700">
          Are you sure you want to delete vendor <strong>"{vendorName}"</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

interface Props {
  vendor: Vendor;
}

const VendorCard: React.FC<Props> = ({ vendor }) => {
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    
    try {
      const result = await deleteVendor(vendor.user_id);
      
      if (result.success) {
        router.push("/dashboard/vendor");
        router.refresh();
      } else {
        alert(result.error || "Failed to delete vendor");
        setIsDeleting(false);
        setShowDeleteModal(false);
      }
    } catch (error) {
      console.error("Error deleting vendor:", error);
      alert("Failed to delete vendor. Please try again.");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="p-6 border shadow-lg rounded-lg bg-white max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-3">{vendor.name}</h2>

      <p><strong>Email:</strong> {vendor.email}</p>
      <p><strong>Phone:</strong> {vendor.phone}</p>
      <p><strong>Address:</strong> {vendor.address || "N/A"}</p>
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
          onClick={handleDeleteClick}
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

      <DeleteModal
        isOpen={showDeleteModal}
        vendorName={vendor.name}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default VendorCard;
