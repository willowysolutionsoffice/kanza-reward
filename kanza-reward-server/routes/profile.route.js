import express from "express";
import {
  updateUserProfile,
  getUserProfileDetails,
  addWalletTransaction,
} from "../controllers/profile.controller.js";

const router = express.Router();

// 🧍‍♂️ Update Profile
router.put("/profile/:userId", updateUserProfile);

// 👤 Get full profile details (with wallet, rewards, transactions)
router.get("/profile/:userId", getUserProfileDetails);

// 💰 Add wallet transaction (credit/debit)
router.post("/wallet/transaction", addWalletTransaction);

export default router;
