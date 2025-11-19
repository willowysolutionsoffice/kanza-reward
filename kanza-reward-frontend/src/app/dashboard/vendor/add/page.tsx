"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddVendor() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const router = useRouter();

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    await fetch("http://localhost:5000/api/vendor/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    router.push("/vendor");
  };

  return (
    <div className="p-10 max-w-xl mx-auto">
      <h1 className="text-3xl mb-5 font-bold">Add Vendor</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          className="p-2 border rounded"
          placeholder="Name"
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />

        <input
          className="p-2 border rounded"
          placeholder="Email"
          onChange={(e) => setValues({ ...values, email: e.target.value })}
        />

        <input
          className="p-2 border rounded"
          placeholder="Phone"
          onChange={(e) => setValues({ ...values, phone: e.target.value })}
        />

        <input
          className="p-2 border rounded"
          placeholder="Address"
          onChange={(e) => setValues({ ...values, address: e.target.value })}
        />

        <button className="px-4 py-2 bg-green-600 text-white rounded">
          Add Vendor
        </button>
      </form>
    </div>
  );
}
