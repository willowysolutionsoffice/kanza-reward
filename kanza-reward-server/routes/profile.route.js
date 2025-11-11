import express from "express";
import {
  updateUserProfile,
  addWalletAmount,
  getWalletByUserId,
  getRewardsByUserId,
  getTransactionsByUserId,
} from "../controllers/profile.controller.js";

const router = express.Router();

router.put("/profile/:userId", updateUserProfile); // Update profile
router.post("/wallet/add", addWalletAmount); // Add money to wallet
router.get("/wallet/:userId", getWalletByUserId); // Get wallet by user
router.get("/rewards/:userId", getRewardsByUserId); // Get rewards by user
router.get("/transactions/:userId", getTransactionsByUserId); // Get transactions by user

export default router;
