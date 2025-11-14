import express from "express";
import {
  startUPIPayment,
  upiCallback,
  payWithWallet,
  getTransactionHistory,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/upi", startUPIPayment);
router.post("/callback", upiCallback);
router.post("/wallet", payWithWallet);

router.get("/transactions/:userId", getTransactionHistory);

export default router;
