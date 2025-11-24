import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRouter from "./routes/auth.route.js";
import productRouter from "./routes/product.route.js";
import userRouter from "./routes/profile.route.js";
import paymentRouter from "./routes/payment.route.js";
import vendorRouter from "./routes/vendor.route.js";
import rewardRouter from "./routes/reward.route.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api", productRouter);
app.use("/api/user", userRouter);
app.use("/api/payment",paymentRouter)
app.use("/api/vendor",vendorRouter)
app.use("/api/rewards", rewardRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
