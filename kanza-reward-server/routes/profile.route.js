import express from "express";
import {
  updateUserProfile,
  createWalletForUser,
  addWalletTransaction,
  getUserWalletDetails,
  getUserRewards,
  getUserTransactions,
  getUserProfileDetails,
  openUserWallet
} from "../controllers/profile.controller.js";

const router = express.Router();


// 🧍‍♂ Update Profile
router.put("/profile/:userId", updateUserProfile);

// 👤 Get Full Profile
router.get("/profile/details/:userId", getUserProfileDetails);

// 🪙 Create wallet (user triggers this)
router.post("/wallet/create/:userId", createWalletForUser);

// 💰 Add Wallet Transaction
router.post("/wallet/add", addWalletTransaction);

// 👛 Get Wallet + All Transactions
router.get("/wallet/:userId", getUserWalletDetails);

// 🟢 NEW — Open Wallet (Auto-create wallet if not exists)
router.get("/wallet/open/:userId", openUserWallet);

// 🎁 Get Rewards
router.get("/rewards/:userId", getUserRewards);

// 💳 Get All Payment Transactions
router.get("/transactions/:userId", getUserTransactions);

export default router;