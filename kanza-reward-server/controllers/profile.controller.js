import { PrismaClient } from "../generated/prisma/index.js";

const prisma = new PrismaClient();

// ----------------------
// Update user profile
// ----------------------
export const updateUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, phone, address } = req.body;

    const updatedUser = await prisma.user.update({
      where: { user_id: userId },
      data: { name, email, phone, address },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        wallet_balance: true,
        created_at: true,
        updated_at: true,
      },
    });

    res.status(200).json({
      message: "User profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ----------------------
// Add money to wallet
// ----------------------
export const addWalletAmount = async (req, res) => {
  try {
    const { userId, amount } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({ error: "userId and amount are required" });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const newBalance = user.wallet_balance + Number(amount);

    const updatedWallet = await prisma.user.update({
      where: { user_id: userId },
      data: { wallet_balance: newBalance },
      select: {
        user_id: true,
        wallet_balance: true,
        updated_at: true,
      },
    });

    res.status(200).json({
      message: "Wallet updated successfully",
      wallet: updatedWallet,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ----------------------
// Get wallet by user ID
// ----------------------
export const getWalletByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        name: true,
        wallet_balance: true,
        updated_at: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ wallet: user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ----------------------
// Get rewards by user ID
// ----------------------
export const getRewardsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const rewards = await prisma.reward.findMany({
      where: { vendor_id: userId },
      select: {
        reward_id: true,
        station_id: true,
        vendor_id: true,
        limit_amount: true,
        created_at: true,
        updated_at: true,
      },
    });

    res.status(200).json({ rewards });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ----------------------
// Get transactions by user ID
// ----------------------
export const getTransactionsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const transactions = await prisma.transaction.findMany({
      where: { user_id: userId },
      select: {
        txn_id: true,
        user_id: true,
        station_id: true,
        amount: true,
        mode: true,
        status: true,
        reward_points_earned: true,
        timestamp: true,
      },
    });

    res.status(200).json({ transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
