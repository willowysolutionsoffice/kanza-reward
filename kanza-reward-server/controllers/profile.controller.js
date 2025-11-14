import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/**
 * 🧍‍♂ PUT /api/user/profile/:userId
 * Update user profile details
 */
export const updateUserProfile = async (req, res) => {
  const { userId } = req.params;
  const { name, email, phone, address } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const updatedUser = await prisma.user.update({
      where: { user_id: userId },
      data: { name, email, phone, address },
    });

    res.status(200).json({
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 💰 POST /api/user/wallet/add
 * Add (credit/debit) a wallet transaction and update balance
 */
export const addWalletTransaction = async (req, res) => {
  const { wallet_id, txn_id, type, amount } = req.body;

  try {
    const wallet = await prisma.wallet.findUnique({
      where: { wallet_id },
    });

    if (!wallet) {
      return res.status(404).json({ error: "Wallet not found" });
    }

    // Calculate new balance
    const decimalAmount = parseFloat(amount);
    let newBalance =
      type === "credit"
        ? wallet.balance + decimalAmount
        : wallet.balance - decimalAmount;

    // Update wallet balance
    const updatedWallet = await prisma.wallet.update({
      where: { wallet_id },
      data: { balance: newBalance },
    });

    // Record wallet transaction
    const transaction = await prisma.walletTransaction.create({
      data: {
        wallet_id,
        txn_id,
        type,
        amount: decimalAmount,
      },
    });

    res.status(201).json({
      message: "Wallet transaction added successfully",
      wallet: updatedWallet,
      transaction,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 👛 GET /api/user/wallet/:userId
 * Fetch wallet details + all wallet transactions
 */
export const getUserWalletDetails = async (req, res) => {
  const { userId } = req.params;

  try {
    const wallet = await prisma.wallet.findUnique({
      where: { user_id: userId },
      include: {
        walletTransactions: {
          orderBy: { timestamp: "desc" },
        },
      },
    });

    if (!wallet) {
      return res.status(404).json({ error: "Wallet not found" });
    }

    res.status(200).json({
      message: "Wallet details retrieved successfully",
      wallet,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 🎁 GET /api/user/rewards/:userId
 * Fetch all rewards for a specific user (vendor or regular)
 */
export const getUserRewards = async (req, res) => {
  const { userId } = req.params;

  try {
    const rewards = await prisma.reward.findMany({
      where: { vendor_id: userId },
      orderBy: { created_at: "desc" },
    });

    res.status(200).json({
      message: "User rewards retrieved successfully",
      count: rewards.length,
      rewards,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 💳 GET /api/user/transactions/:userId
 * Fetch all user payment transactions
 */
export const getUserTransactions = async (req, res) => {
  const { userId } = req.params;

  try {
    const transactions = await prisma.transaction.findMany({
      where: { user_id: userId },
      orderBy: { timestamp: "desc" },
    });

    res.status(200).json({
      message: "User transactions retrieved successfully",
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 👤 (Optional helper) GET /api/user/profile/:userId
 * Fetch complete profile (with wallet + rewards + wallet transactions)
 */
export const getUserProfileDetails = async (req, res) => {
  const { userId } = req.params;

  try {
    const userProfile = await prisma.user.findUnique({
      where: { user_id: userId },
      include: {
        wallet: {
          include: {
            walletTransactions: true,
          },
        },
        products: true,
      },
    });

    if (!userProfile) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Profile details retrieved successfully",
      data: userProfile,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 🟢 GET /api/user/wallet/open/:userId
 * Open wallet from button click
 * → If wallet NOT created, create new wallet automatically
 */
export const openUserWallet = async (req, res) => {
    const { userId } = req.params;
  
    try {
      // Check user exists
      const user = await prisma.user.findUnique({ where: { user_id: userId } });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
  
      // Check wallet exists
      let wallet = await prisma.wallet.findUnique({
        where: { user_id: userId },
        include: {
          walletTransactions: {
            orderBy: { timestamp: "desc" }
          }
        }
      });
  
      // If wallet does NOT exist → create it
      if (!wallet) {
        wallet = await prisma.wallet.create({
          data: {
            user_id: userId,
            balance: 0
          },
          include: { walletTransactions: true }
        });
  
        return res.status(201).json({
          message: "New wallet created successfully",
          wallet
        });
      }
  
      // If wallet exists → open it
      res.status(200).json({
        message: "Wallet fetched successfully",
        wallet
      });
  
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
// 🪙 Create wallet for user (by user action)
export const createWalletForUser = async (req, res) => {
  const { userId } = req.params;

  try {
    // Check user exists
    const user = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check existing wallet
    const existingWallet = await prisma.wallet.findUnique({
      where: { user_id: userId }, // user_id is unique
    });

    if (existingWallet) {
      return res.status(200).json({
        message: "Wallet already exists",
        data: existingWallet,
      });
    }

    // Create wallet
    const wallet = await prisma.wallet.create({
      data: {
        user_id: userId,
        balance: "0.00",
      },
    });

    res.status(201).json({
      message: "Wallet created successfully",
      data: wallet,
    });
  } catch (error) {
    console.error("createWalletForUser Error:", error);

    if (error.code === "P2002") {
      return res.status(200).json({
        message: "Wallet already exists",
      });
    }

    res.status(500).json({ error: error.message });
  }
};
