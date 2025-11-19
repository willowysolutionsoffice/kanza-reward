"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVendor } from "./Api";

interface Vendor {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  address?: string | null;
}

interface Props {
  vendors: Vendor[];
}

interface DeleteModalProps {
  isOpen: boolean;
  vendorId: string;
  vendorName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ isOpen, vendorName, onConfirm, onCancel, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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

const VendorTable: React.FC<Props> = ({ vendors }) => {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ vendorId: string; vendorName: string } | null>(null);

  const handleDeleteClick = (vendorId: string, vendorName: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    setDeleteModal({ vendorId, vendorName });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal) return;

    setDeletingId(deleteModal.vendorId);
    
    try {
      const result = await deleteVendor(deleteModal.vendorId);
      
      if (result.success) {
        setDeleteModal(null);
        router.refresh();
      } else {
        alert(result.error || "Failed to delete vendor");
        setDeletingId(null);
      }
    } catch (error) {
      console.error("Error deleting vendor:", error);
      alert("An error occurred while deleting the vendor");
      setDeletingId(null);
    }
  };

  const handleDeleteCancel = () => {
    if (deletingId === null) {
      setDeleteModal(null);
    }
  };

  const handleEdit = (vendorId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    router.push(`/dashboard/vendor/edit/${vendorId}`);
  };

  const handleViewDetails = (vendorId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    router.push(`/dashboard/vendor/${vendorId}`);
  };

  if (!vendors || vendors.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No vendors found. Add a new vendor to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border rounded-lg shadow">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Address</th>
            <th className="p-3 text-left">Actions</th>
          </tr>
        </thead>

        <tbody>
          {vendors.map((v) => (
            <tr
              key={v.user_id}
              className="border-t hover:bg-gray-50 transition-colors"
            >
              <td className="p-3 font-medium">{v.name}</td>
              <td className="p-3">{v.email}</td>
              <td className="p-3">{v.phone}</td>
              <td className="p-3">{v.address || "N/A"}</td>
              <td className="p-3">
                <div className="flex gap-2">
                  <button
                    onClick={(e) => handleViewDetails(v.user_id, e)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors flex items-center gap-1"
                    title="View vendor details"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    View
                  </button>
                  <button
                    onClick={(e) => handleEdit(v.user_id, e)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                    title="Edit vendor"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(v.user_id, v.name, e)}
                    disabled={deletingId === v.user_id}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    title="Delete vendor"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {deleteModal && (
        <DeleteModal
          isOpen={true}
          vendorId={deleteModal.vendorId}
          vendorName={deleteModal.vendorName}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          isDeleting={deletingId === deleteModal.vendorId}
        />
      )}
    </div>
  );
};

export default VendorTable;
