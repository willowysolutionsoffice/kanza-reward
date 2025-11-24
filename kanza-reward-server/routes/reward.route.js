import express from "express";
import {
  protect,
  authorize,
  getRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward,
  getVendorProducts,
} from "../controllers/reward.controller.js";

const router = express.Router();

// All routes require authentication and vendor role
router.use(protect);
router.use(authorize('vendor', 'admin'));

// Get vendor's available products (for dropdown in create form)
router.get('/products', getVendorProducts);  // Changed from /rewards/products

// Get all rewards for logged-in vendor
router.get('/', getRewards);  // Changed from /rewards

// Get single reward by ID
router.get('/:id', getRewardById);  // Changed from /rewards/:id

// Create new reward
router.post('/', createReward);  // Changed from /rewards

// Update reward
router.put('/:id', updateReward);  // Changed from /rewards/:id

// Delete reward
router.delete('/:id', deleteReward);  // Changed from /rewards/:id

export default router;