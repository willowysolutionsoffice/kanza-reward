import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, address, role } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ 
        error: "Missing required fields: name, email, phone, and password are required" 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ 
        error: "Password must be at least 6 characters long" 
      });
    }

    // Check if user already exists (email or phone)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { phone }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(409).json({ error: "User with this email already exists" });
      }
      if (existingUser.phone === phone) {
        return res.status(409).json({ error: "User with this phone number already exists" });
      }
    }

    // Validate role if provided
    if (role && !["admin", "vendor", "user"].includes(role)) {
      return res.status(400).json({ 
        error: "Invalid role. Must be one of: admin, vendor, user" 
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        address: address || null,
        role: role || "user"
      },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        wallet_balance: true,
        created_at: true
      }
    });

    res.status(201).json({ 
      message: "User registered successfully",
      user 
    });
  } catch (err) {
    // Handle Prisma unique constraint errors
    if (err.code === "P2002") {
      const field = err.meta?.target?.[0];
      return res.status(409).json({ 
        error: `User with this ${field} already exists` 
      });
    }
    
    res.status(500).json({ error: err.message });
  }
};

// ✅ LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    // Validate input
    if (!emailOrPhone || !password) {
      return res.status(400).json({ 
        error: "Email/Phone and password are required" 
      });
    }

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailOrPhone },
          { phone: emailOrPhone }
        ]
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "kanza_secret",
      { expiresIn: "7d" }
    );

    // Return response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        wallet_balance: user.wallet_balance,
        created_at: user.created_at
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const { emailOrPhone, oldPassword, newPassword } = req.body;

    // Validate input
    if (!emailOrPhone || !oldPassword || !newPassword) {
      return res.status(400).json({ 
        error: "Email/Phone, old password, and new password are required" 
      });
    }

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailOrPhone },
          { phone: emailOrPhone }
        ]
      }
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
      return res.status(400).json({ error: "New password must be at least 6 characters long" });
    }

    // Hash and update password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { password: hashedNewPassword }
    });

    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
