import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// 🧍‍♂️ Update user profile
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

// 💰 View user wallet + transactions + rewards
export const getUserProfileDetails = async (req, res) => {
  const { userId } = req.params;

  try {
    const userProfile = await prisma.user.findUnique({
      where: { user_id: userId },
      include: {
        wallet: {
          include: {
            transactions: true,
          },
        },
        rewards: true, // If you already have a rewards model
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

// 🪙 Create wallet transaction (credit/debit)
export const addWalletTransaction = async (req, res) => {
  const { wallet_id, txn_id, type, amount } = req.body;

  try {
    const wallet = await prisma.wallet.findUnique({
      where: { wallet_id },
    });

    if (!wallet) {
      return res.status(404).json({ error: "Wallet not found" });
    }

    // Update wallet balance
    let newBalance =
      type === "credit"
        ? wallet.balance.plus(amount)
        : wallet.balance.minus(amount);

    const updatedWallet = await prisma.wallet.update({
      where: { wallet_id },
      data: { balance: newBalance },
    });

    // Create transaction
    const transaction = await prisma.walletTransaction.create({
      data: {
        wallet_id,
        txn_id,
        type,
        amount,
      },
    });

    res.status(201).json({
      message: "Transaction added successfully",
      data: {
        wallet: updatedWallet,
        transaction,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
