import express from "express";
import {
  listProducts,
  getProductById,
  getNearbyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";

const router = express.Router();


router.get("/products", listProducts);               // GET all products
router.get("/products/:id", getProductById);         // GET product by ID
router.get("/products/nearby", getNearbyProducts);   // GET nearby products


router.post("/products", createProduct);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

export default router;
