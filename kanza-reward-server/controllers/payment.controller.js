import { PrismaClient } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library.js";

const prisma = new PrismaClient();

/** ---------- START UPI PAYMENT ---------- */
export const startUPIPayment = async (req, res) => {
  try {
    const { user_id, product_id, amount } = req.body;

    if (!user_id || !product_id || !amount) {
      return res.status(400).json({ error: "user_id, product_id, amount are required" });
    }

    // Get product UPI details
    const product = await prisma.product.findUnique({
      where: { product_id },
      select: { upi_id: true }
    });

    if (!product || !product.upi_id) {
      return res.status(404).json({ error: "Vendor UPI not found" });
    }

    // Create pending transaction
    const txn = await prisma.transaction.create({
      data: {
        user_id,
        station_id: product_id,
        amount: new Decimal(amount),
        mode: "upi",
        status: "pending"
      }
    });

    const upiUrl = `upi://pay?pa=${encodeURIComponent(
      product.upi_id
    )}&pn=Vendor&am=${encodeURIComponent(
      amount
    )}&tn=Payment&tr=${txn.txn_id}`;

    return res.json({ txn_id: txn.txn_id, upiUrl });

  } catch (err) {
    console.error("startUPIPayment:", err);
    res.status(500).json({ error: "Failed to initialize UPI payment" });
  }
};


/** ---------- UPI CALLBACK ---------- */
export const upiCallback = async (req, res) => {
  try {
    const { txn_id, status } = req.body;

    if (!txn_id || !status)
      return res.status(400).json({ error: "txn_id and status required" });

    const finalStatus = status === "success" ? "completed" : "failed";

    const updated = await prisma.transaction.update({
      where: { txn_id },
      data: { status: finalStatus }
    });

    res.json({ message: "Transaction updated", updated });
  } catch (err) {
    console.error("upiCallback:", err);
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Transaction not found" });
    }
    res.status(500).json({ error: "Callback update failed" });
  }
};


/** ---------- WALLET PAYMENT ---------- */
export const payWithWallet = async (req, res) => {
  try {
    const { user_id, product_id, amount } = req.body;

    if (!user_id || !product_id || !amount) {
      return res.status(400).json({ error: "user_id, product_id, amount required" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { user_id } });

      if (!wallet) throw new Error("Wallet not found");

      const amt = new Decimal(amount);
      if (wallet.balance < amt) throw new Error("Insufficient balance");

      // Add transaction record
      const txn = await tx.transaction.create({
        data: {
          user_id,
          station_id: product_id,
          amount: amt,
          mode: "wallet",
          status: "completed"
        }
      });

      // Deduct from wallet
      await tx.wallet.update({
        where: { wallet_id: wallet.wallet_id },
        data: { balance: wallet.balance.minus(amt) }
      });

      // Wallet history
      await tx.walletTransaction.create({
        data: {
          wallet_id: wallet.wallet_id,
          txn_id: txn.txn_id,
          type: "debit",
          amount: amt
        }
      });

      return txn;
    });

    return res.json({ message: "Wallet payment successful", transaction: result });

  } catch (err) {
    console.error("payWithWallet:", err);

    const msg =
      err.message === "Wallet not found" || err.message === "Insufficient balance"
        ? err.message
        : "Failed wallet payment";

    return res.status(400).json({ error: msg });
  }
};


/** ---------- USER TRANSACTION HISTORY ---------- */
export const getTransactionHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const txns = await prisma.transaction.findMany({
      where: { user_id: userId },
      orderBy: { timestamp: "desc" },
      include: {
        station: {
          select: {
            name: true,
            upi_id: true
          }
        }
      }
    });

    res.json(txns);

  } catch (err) {
    console.error("getTransactionHistory:", err);
    res.status(500).json({ error: "Failed to fetch transaction history" });
  }
};
