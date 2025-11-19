import express from "express";
import {
  createVendor,
  getAllVendors,
  getVendorById,
  updateVendor,
  deleteVendor,
} from "../controllers/vendor.controller.js";

const router = express.Router();

// POST create vendor
router.post("/", createVendor);

// GET all vendors
router.get("/", getAllVendors);

// GET single vendor
router.get("/:vendorId", getVendorById);

// UPDATE vendor
router.put("/:vendorId", updateVendor);

// DELETE vendor
router.delete("/:vendorId", deleteVendor);

export default router;
