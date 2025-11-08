import express from "express";
import { 
  sendOTP,
  verifyOTP,
  loginUser
,changePassword } from "../controllers/auth.controller.js";

const router = express.Router();

// Registration with OTP
router.post("/send-otp", sendOTP);       // Step 1: Send OTP (no DB storage)
router.post("/verify-otp", verifyOTP);   // Step 2: Verify OTP & Create user in DB

// Login
router.post("/login", loginUser);
router.post("/change-password", changePassword);

export default router;