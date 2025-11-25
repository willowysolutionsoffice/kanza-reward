import VendorTable from "@/components/admin-dashboard/vendor/VendorTable";
import { fetchVendors } from "@/components/admin-dashboard/vendor/Api";

export default async function VendorPage() {
  const data = await fetchVendors();
  const vendors = data.vendors || [];

  return (
    <div className="p-10">
      <h1 className="mb-5 text-3xl font-bold">Vendor List</h1>

      {data.success === false ? (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          {data.error || "Failed to load vendors"}
        </div>
      ) : (
        <VendorTable initialVendors={vendors} />
      )}
    </div>
  );
}
