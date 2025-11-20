import express from "express";
import {
  updateUserProfile,
  createWalletForUser,
  addWalletTransaction,
  getUserWalletDetails,
  getUserRewards,
  getUserTransactions,
  getUserProfileDetails,
   getAllUsers,
   blockUser,
  deleteUser
  
} from "../controllers/profile.controller.js";

const router = express.Router();
// 👤 Get all users
router.get("/", getAllUsers);

// 🔒 Block / Unblock User
// PUT /api/user/block/:userId
router.put("/block/:userId", blockUser);

// 🗑️ Delete User (hard delete)
// DELETE /api/user/:userId
router.delete("/:userId", deleteUser);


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


// 🎁 Get Rewards
router.get("/rewards/:userId", getUserRewards);

// 💳 Get All Payment Transactions
router.get("/transactions/:userId", getUserTransactions);

export default router;