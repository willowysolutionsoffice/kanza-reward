import { fetchVendor } from "@/components/vendor/Api";
import VendorCard from "@/components/vendor/VendorCard";

export default async function VendorDetails({ params }: any) {
  const data = await fetchVendor(params.vendorId);
  const vendor = data.vendor;

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold mb-6">Vendor Details</h1>
      <VendorCard vendor={vendor} />
    </div>
  );
}
