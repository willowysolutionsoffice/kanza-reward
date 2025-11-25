import { fetchVendor } from "@/components/admin-dashboard/vendor/Api";
import VendorCard from "@/components/admin-dashboard/vendor/VendorCard";
import Link from "next/link";

export default async function VendorDetails({
  params,
}: {
  params: Promise<{ vendorId?: string }>;
}) {
  const { vendorId } = await params;

  if (!vendorId) {
    return (
      <div className="p-10">
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 mb-4">
          Vendor ID is required
        </div>
        <Link
          href="/dashboard/vendor"
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 inline-block"
        >
          Back to Vendors
        </Link>
      </div>
    );
  }

  const data = await fetchVendor(vendorId);

  if (!data.success || !data.vendor) {
    return (
      <div className="p-10">
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 mb-4">
          {data.error || "Failed to load vendor details"}
        </div>
        <Link
          href="/dashboard/vendor"
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 inline-block"
        >
          Back to Vendors
        </Link>
      </div>
    );
  }

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold mb-6">Vendor Details</h1>
      <VendorCard vendor={data.vendor} />
    </div>
  );
}
