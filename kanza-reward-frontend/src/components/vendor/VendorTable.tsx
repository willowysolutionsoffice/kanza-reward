"use client";

import React from "react";

interface Vendor {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
}

interface Props {
  vendors: Vendor[];
}

const VendorTable: React.FC<Props> = ({ vendors }) => {
  return (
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
            className="border-t hover:bg-gray-50 cursor-pointer"
            onClick={() => window.location.href = `/vendor/${v.user_id}`}
          >
            <td className="p-3">{v.name}</td>
            <td className="p-3">{v.email}</td>
            <td className="p-3">{v.phone}</td>
            <td className="p-3">{v.address}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default VendorTable;
