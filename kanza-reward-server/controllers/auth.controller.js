import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendOTPEmail } from "../config/email.js";

const prisma = new PrismaClient();
const otpStore = new Map(); // email -> { code, expiresAt, payload, attempts }

const genOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ============================================
// SEND OTP - Registration Only
// ============================================
export const register = async (req, res) => {
  try {
    console.log("📧 sendOTP called with:", req.body);

    const { email, name, phone, password, address, role } = req.body;

    // Validate required fields
    if (!email || !name || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: "Email, name, phone, and password are required",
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
      if (existingUser.email === email) {
        return res.status(409).json({
          success: false,
          error: "User with this email already exists",
        });
      }
      if (existingUser.phone === phone) {
        return res.status(409).json({
          success: false,
          error: "User with this phone number already exists",
        });
      }
    }

    // Validate role if provided
    if (role && !["admin", "vendor", "user"].includes(role)) {
      return res.status(400).json({
        success: false,
        error: "Invalid role. Must be one of: admin, vendor, user",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP
    const code = genOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP with registration data (NO DB storage yet)
    otpStore.set(email, {
      code,
      expiresAt,
      attempts: 0,
      payload: {
        name,
        email,
        phone,
        address: address || null,
        role: role || "user",
        hashedPassword,
      },
    });

    console.log(`✅ Registration OTP generated for ${email}: ${code}`);

    // Send OTP email
    try {
      await sendOTPEmail(email, code);
      console.log(`📨 OTP email sent to ${email}`);
    } catch (emailErr) {
      console.error("❌ Email send failed:", emailErr);
      // Continue - OTP is logged in console
    }

    return res.status(200).json({
      success: true,
      message:
        "OTP sent to your email. Please verify to complete registration.",
      email: email,
    });
  } catch (err) {
    console.error("❌ sendOTP error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// VERIFY OTP - Complete Registration
// ============================================
export const verifyOTP = async (req, res) => {
  try {
    console.log("🔍 verifyOTP called with:", req.body);

    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        error: "Email and OTP code are required",
      });
    }

    const rec = otpStore.get(email);

    if (!rec) {
      return res.status(400).json({
        success: false,
        error: "No OTP request found. Please request a new OTP.",
      });
    }

    // Check expiry
    if (rec.expiresAt < new Date()) {
      otpStore.delete(email);
      return res.status(400).json({
        success: false,
        error: "OTP expired. Please request a new one.",
      });
    }

    // Check code
    if (rec.code !== code.toString()) {
      rec.attempts = (rec.attempts || 0) + 1;
      if (rec.attempts >= 5) {
        otpStore.delete(email);
        return res.status(400).json({
          success: false,
          error: "Too many failed attempts. Please request a new OTP.",
        });
      }
      return res.status(400).json({
        success: false,
        error: "Invalid OTP code",
        attemptsLeft: 5 - rec.attempts,
      });
    }

    // CREATE USER IN DATABASE
    const user = await prisma.user.create({
      data: {
        name: rec.payload.name,
        email: rec.payload.email,
        phone: rec.payload.phone,
        password: rec.payload.hashedPassword,
        address: rec.payload.address,
        role: rec.payload.role,
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        isBlocked: true, 
      },
    });

    console.log(`✅ User created: ${user.email}`);

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "dev_secret_change_me",
      { expiresIn: "7d" }
    );

    // Clear OTP data
    otpStore.delete(email);

    return res.status(201).json({
      success: true,
      message: "Registration completed successfully",
      token,
      user,
    });
  } catch (err) {
    console.error("❌ verifyOTP error:", err);

    // Handle Prisma unique constraint errors
    if (err.code === "P2002") {
      const field = err.meta?.target?.[0];
      return res.status(409).json({
        success: false,
        error: `User with this ${field} already exists`,
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// LOGIN (updated: role-based redirect target)
// ============================================
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "dev_secret_change_me",
      { expiresIn: "7d" }
    );

    // Decide redirect target based on role
    let redirectTo = "/dashboard"; // default for normal users
    if (user.role === "admin") redirectTo = "/dashboard";
    else if (user.role === "vendor") redirectTo = "/vendor";

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      redirectTo, // <-- front-end should use this to navigate
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        wallet_balance: user.wallet_balance,
        isBlocked: user.isBlocked,
      },
    });
  } catch (err) {
    console.error("❌ Login error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ✅ CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const { emailOrPhone, oldPassword, newPassword } = req.body;

    // Validate input
    if (!emailOrPhone || !oldPassword || !newPassword) {
      return res.status(400).json({
        error: "Email/Phone, old password, and new password are required",
      });
    }

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrPhone }, { phone: emailOrPhone }],
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isOldPasswordValid) {
      return res.status(401).json({ error: "Old password is incorrect" });
    }

    // Validate new password
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "New password must be at least 6 characters long" });
    }

    // Hash and update password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { password: hashedNewPassword },
    });

    res.status(200).json({ 
  success: true,
  message: "Password changed successfully" 
});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// FORGOT PASSWORD - Send OTP
// ============================================
export const forgotPassword = async (req, res) => {
  try {
    console.log("🔐 forgotPassword called with:", req.body);

    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Email is required",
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

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "No account found with this email",
      });
    }

    // Generate OTP
    const code = genOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP for password reset
    otpStore.set(email, {
      code,
      expiresAt,
      attempts: 0,
      type: "forgot-password",
      payload: { email },
    });

    console.log(`✅ Forgot password OTP generated for ${email}: ${code}`);

    // Send OTP email
    try {
      await sendOTPEmail(email, code);
      console.log(`📨 Forgot password OTP sent to ${email}`);
    } catch (emailErr) {
      console.error("❌ Email send failed:", emailErr);
      // Continue - OTP is logged in console
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email. Please verify to reset your password.",
      email: email,
    });
  } catch (err) {
    console.error("❌ forgotPassword error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// VERIFY FORGOT PASSWORD OTP
// ============================================
export const verifyForgotPasswordOTP = async (req, res) => {
  try {
    console.log("🔍 verifyForgotPasswordOTP called with:", req.body);

    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        error: "Email and OTP code are required",
      });
    }

    const rec = otpStore.get(email);

    if (!rec) {
      return res.status(400).json({
        success: false,
        error: "No OTP request found. Please request a new OTP.",
      });
    }

    // Check if this is a forgot-password OTP
    if (rec.type !== "forgot-password") {
      return res.status(400).json({
        success: false,
        error: "Invalid OTP type. Please use the registration OTP endpoint.",
      });
    }

    // Check expiry
    if (rec.expiresAt < new Date()) {
      otpStore.delete(email);
      return res.status(400).json({
        success: false,
        error: "OTP expired. Please request a new one.",
      });
    }

    // Check code
    if (rec.code !== code.toString()) {
      rec.attempts = (rec.attempts || 0) + 1;
      if (rec.attempts >= 5) {
        otpStore.delete(email);
        return res.status(400).json({
          success: false,
          error: "Too many failed attempts. Please request a new OTP.",
        });
      }
      return res.status(400).json({
        success: false,
        error: "Invalid OTP code",
        attemptsLeft: 5 - rec.attempts,
      });
    }

    console.log(`✅ Forgot password OTP verified for ${email}`);

    // Mark as verified (keep in store for reset-password)
    rec.verified = true;

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully. You can now reset your password.",
      email: email,
    });
  } catch (err) {
    console.error("❌ verifyForgotPasswordOTP error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// RESET PASSWORD
// ============================================
export const resetPassword = async (req, res) => {
  try {
    console.log("🔄 resetPassword called");

    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: "Email and new password confirm password are required",
      });
    }

    // Validate password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Check if OTP was verified
    const rec = otpStore.get(email);
    if (!rec || !rec.verified || rec.type !== "forgot-password") {
      return res.status(400).json({
        success: false,
        error: "Please verify OTP first using forgot-password flow",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in database
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    // Clear OTP data
    otpStore.delete(email);

    console.log(`✅ Password reset successful for ${email}`);

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. You can now login with your new password.",
    });
  } catch (err) {
    console.error("❌ resetPassword error:", err);

    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};
// ============================================
// GET USER PROFILE
// ============================================
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.userId; // From JWT token

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        isBlocked: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    console.error("❌ Get profile error:", err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// UPDATE USER PROFILE
// ============================================
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.userId; // From JWT token
    const { name, phone, address } = req.body;

    // Validate required fields
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        error: "Name and phone are required",
      });
    }

    // Check if phone is already used by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        phone,
        NOT: {
          user_id: userId,
        },
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "Phone number is already in use by another account",
      });
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { user_id: userId },
      data: {
        name,
        phone,
        address: address || null,
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true,
        isBlocked: true,
      },
    });

    console.log(`✅ Profile updated for user: ${updatedUser.email}`);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("❌ Update profile error:", err);

    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ============================================
// JWT AUTHENTICATION MIDDLEWARE
// ============================================
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Access token required",
    });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "dev_secret_change_me",
    (err, user) => {
      if (err) {
        return res.status(403).json({
          success: false,
          error: "Invalid or expired token",
        });
      }
      req.user = user;
      next();
    }
  );
};