import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * 🟢 Create a new vendor
 */
export const createVendor = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: "Name, email, phone, and password are required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "User with this email or phone already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create vendor
    const vendor = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        address: address || null,
        role: "vendor",
      },
    });

    // Remove password from response
    const { password: _, ...vendorWithoutPassword } = vendor;

    res.status(201).json({
      success: true,
      message: "Vendor created successfully",
      vendor: vendorWithoutPassword,
    });
  } catch (error) {
    console.error("Error creating vendor:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to create vendor",
    });
  }
};

/**
 * 🟢 Get all vendors
 */
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await prisma.user.findMany({
      where: { role: "vendor" },
      orderBy: { created_at: "desc" },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        updated_at: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Vendors fetched successfully",
      count: vendors.length,
      vendors,
    });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch vendors",
    });
  }
};

/**
 * 🟡 Get a single vendor
 */
export const getVendorById = async (req, res) => {
  const { vendorId } = req.params;

  if (!vendorId) {
    return res.status(400).json({
      success: false,
      error: "Vendor ID is required",
    });
  }

  try {
    const vendor = await prisma.user.findUnique({
      where: { user_id: vendorId },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    if (vendor.role !== "vendor") {
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vendor details fetched",
      vendor,
    });
  } catch (error) {
    console.error("Error fetching vendor:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch vendor",
    });
  }
};

/**
 * 🟠 Update vendor
 */
export const updateVendor = async (req, res) => {
  const { vendorId } = req.params;
  const { name, email, phone, address } = req.body;

  try {
    // Check if vendor exists
    const existingVendor = await prisma.user.findUnique({
      where: { user_id: vendorId },
    });

    if (!existingVendor || existingVendor.role !== "vendor") {
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    // Validate email format if provided
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: "Invalid email format",
        });
      }
    }

    // Check if email or phone already exists (excluding current vendor)
    if (email || phone) {
      const orConditions = [];
      if (email) orConditions.push({ email });
      if (phone) orConditions.push({ phone });

      const duplicateUser = await prisma.user.findFirst({
        where: {
          AND: [
            { user_id: { not: vendorId } },
            { OR: orConditions },
          ],
        },
      });

      if (duplicateUser) {
        return res.status(400).json({
          success: false,
          error: "Email or phone already exists",
        });
      }
    }

    // Build update data object
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (address !== undefined) updateData.address = address || null;

    const updatedVendor = await prisma.user.update({
      where: { user_id: vendorId },
      data: updateData,
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        updated_at: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Vendor updated successfully",
      vendor: updatedVendor,
    });
  } catch (error) {
    console.error("Error updating vendor:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to update vendor",
    });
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
      return res.status(404).json({
        success: false,
        error: "Vendor not found",
      });
    }

    await prisma.user.delete({
      where: { user_id: vendorId },
    });

    res.status(200).json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting vendor:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to delete vendor",
    });
  }
};
