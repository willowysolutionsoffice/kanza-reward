import express from "express";
import {
  register,
  verifyOTP,
  loginUser,
  forgotPassword,
  verifyForgotPasswordOTP,
  resetPassword,
  changePassword,
  getUserProfile,        
  updateUserProfile,     
  authenticateToken,    
} from "../controllers/auth.controller.js";

const router = express.Router();

// Registration with OTP
router.post("/register", register); // Step 1: Send OTP (no DB storage)
router.post("/verify-otp", verifyOTP); // Step 2: Verify OTP & Create user in DB

// Forgot Password Flow
router.post("/forgot-password", forgotPassword); // Step 1: Send OTP to email
router.post("/verify-forgot-password", verifyForgotPasswordOTP); // Step 2: Verify OTP
router.post("/reset-password", resetPassword); // Step 3: Set new password

// Login
router.post("/login", loginUser);
router.post("/change-password", changePassword);


// User Profile (NEW)
router.get("/profile", authenticateToken, getUserProfile);
router.put("/profile", authenticateToken, updateUserProfile);


export default router;
