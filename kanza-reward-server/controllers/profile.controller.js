import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/**
 * 👥 GET /api/user
 * Fetch all users 
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { created_at: "desc" },
      select: {
        user_id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        created_at: true,
        // add more fields if needed
      },
    });

    return res.status(200).json({
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    console.error("getAllUsers Error:", error);
    return res.status(500).json({ error: error.message });
  }
};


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
/**
 * 🔒 PUT /api/user/block/:userId
 * Block or unblock a user. Body: { isBlocked: boolean } (defaults to true)
 */
export const blockUser = async (req, res) => {
  const { userId } = req.params;
  // prefer explicit boolean from body, otherwise default to true (block)
  const { isBlocked } = req.body ?? {};
  const setBlocked = typeof isBlocked === "boolean" ? isBlocked : true;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const updated = await prisma.user.update({
      where: { user_id: userId },
      data: { isBlocked: setBlocked },
      select: {
        user_id: true,
        name: true,
        email: true,
        isBlocked: true,
      },
    });

    return res.status(200).json({
      message: setBlocked ? "User blocked successfully" : "User unblocked successfully",
      data: updated,
    });
  } catch (error) {
    console.error("blockUser Error:", error);
    // Prisma record not found code
    if (error?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(500).json({ error: error.message || "Server error" });
  }
};

/**
 * 🗑️ DELETE /api/user/:userId
 * Permanently delete a user (hard delete). Ensure you want this behaviour before enabling.
 */
export const deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    // optional: check existence first for nicer error message
    const existingUser = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!existingUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const deleted = await prisma.user.delete({
      where: { user_id: userId },
      select: {
        user_id: true,
        name: true,
        email: true,
      },
    });

    return res.status(200).json({
      message: "User deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("deleteUser Error:", error);
    if (error?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    // If there are FK constraints you may get another Prisma error; return 500 for that
    return res.status(500).json({ error: error.message || "Server error" });
  }
};
