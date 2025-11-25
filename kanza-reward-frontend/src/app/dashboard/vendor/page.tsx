import VendorTable from "@/components/admin-dashboard/vendor/VendorTable";
import { fetchVendors } from "@/components/admin-dashboard/vendor/Api";
import Link from "next/link";

export default async function VendorPage() {
  const data = await fetchVendors();
  const vendors = data.vendors || [];

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-3xl font-bold">Vendor List</h1>

        <Link
          href="/dashboard/vendor/add"
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
        >
          + Add Vendor
        </Link>
      </div>

      {data.success === false ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700">
          {data.error || "Failed to load vendors"}
        </div>
      ) : (
        <VendorTable vendors={vendors} />
      )}
    </div>
  );
}
