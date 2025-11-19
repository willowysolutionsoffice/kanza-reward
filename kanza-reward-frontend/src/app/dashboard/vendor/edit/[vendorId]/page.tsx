"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EditVendor({ params }: any) {
  const { vendorId } = params;
  const [vendor, setVendor] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    fetch(`http://localhost:5000/api/vendor/${vendorId}`)
      .then((res) => res.json())
      .then((data) => setVendor(data.vendor));
  }, []);

  const updateVendor = async (e: any) => {
    e.preventDefault();

    await fetch(`http://localhost:5000/api/vendor/${vendorId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vendor),
    });

    router.push("/vendor");
  };

  if (!vendor) return <p>Loading...</p>;

  return (
    <div className="p-10 max-w-xl mx-auto">
      <h1 className="text-2xl mb-4 font-semibold">Edit Vendor</h1>

      <form onSubmit={updateVendor} className="flex flex-col gap-4">
        <input
          value={vendor.name}
          onChange={(e) => setVendor({ ...vendor, name: e.target.value })}
          className="p-2 border rounded"
          placeholder="Name"
        />

        <input
          value={vendor.email}
          onChange={(e) => setVendor({ ...vendor, email: e.target.value })}
          className="p-2 border rounded"
          placeholder="Email"
        />

        <input
          value={vendor.phone}
          onChange={(e) => setVendor({ ...vendor, phone: e.target.value })}
          className="p-2 border rounded"
          placeholder="Phone"
        />

        <input
          value={vendor.address}
          onChange={(e) => setVendor({ ...vendor, address: e.target.value })}
          className="p-2 border rounded"
          placeholder="Address"
        />

        <button className="px-4 py-2 bg-blue-600 text-white rounded">
          Save Changes
        </button>
      </form>
    </div>
  );
}
