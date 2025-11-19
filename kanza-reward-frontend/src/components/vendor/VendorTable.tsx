"use client";

import React from "react";
import { useRouter } from "next/navigation";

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

const VendorTable: React.FC<Props> = ({ vendors }) => {
  const router = useRouter();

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
          </tr>
        </thead>

        <tbody>
          {vendors.map((v) => (
            <tr
              key={v.user_id}
              className="border-t hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => router.push(`/dashboard/vendor/${v.user_id}`)}
            >
              <td className="p-3 font-medium">{v.name}</td>
              <td className="p-3">{v.email}</td>
              <td className="p-3">{v.phone}</td>
              <td className="p-3">{v.address || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VendorTable;
