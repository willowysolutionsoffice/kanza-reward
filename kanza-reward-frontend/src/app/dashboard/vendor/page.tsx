import VendorTable from "@/components/vendor/VendorTable";
import { fetchVendors } from "@/components/vendor/Api";
import Link from "next/link";

export default async function VendorPage() {
  const data = await fetchVendors();
  const vendors = data.vendors;

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-3xl font-bold">Vendor List</h1>

        <Link
          href="/vendor/add"
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          + Add Vendor
        </Link>
      </div>

      <VendorTable vendors={vendors} />
    </div>
  );
}
