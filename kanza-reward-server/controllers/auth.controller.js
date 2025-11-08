import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcryptjs";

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

export const loginUser = async (req, res) => {
  try {
    // logic
    res.status(200).json({ message: "User logged in" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
