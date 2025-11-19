import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/**
 * 🟢 Get all vendors
 */
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await prisma.user.findMany({
      where: { role: "vendor" },
      orderBy: { created_at: "desc" },
    });

    res.status(200).json({
      message: "Vendors fetched successfully",
      count: vendors.length,
      vendors,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 🟡 Get a single vendor
 */
export const getVendorById = async (req, res) => {
  const { vendorId } = req.params;

  try {
    const vendor = await prisma.user.findUnique({
      where: { user_id: vendorId },
    });

    if (!vendor || vendor.role !== "vendor") {
      return res.status(404).json({ error: "Vendor not found" });
    }

    res.status(200).json({
      message: "Vendor details fetched",
      vendor,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 🟠 Update vendor
 */
export const updateVendor = async (req, res) => {
  const { vendorId } = req.params;
  const { name, email, phone, address } = req.body;

  try {
    const updatedVendor = await prisma.user.update({
      where: { user_id: vendorId },
      data: { name, email, phone, address },
    });

    res.status(200).json({
      message: "Vendor updated successfully",
      vendor: updatedVendor,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 🔴 Delete vendor
 */
export const deleteVendor = async (req, res) => {
  const { vendorId } = req.params;

  try {
    // Ensure only vendor users can be deleted
    const vendor = await prisma.user.findUnique({
      where: { user_id: vendorId },
    });

    if (!vendor || vendor.role !== "vendor") {
      return res.status(404).json({ error: "Vendor not found" });
    }

    await prisma.user.delete({
      where: { user_id: vendorId },
    });

    res.status(200).json({ message: "Vendor deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
