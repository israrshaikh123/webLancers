import express from "express";
import { protect } from "../middleware/authMiddleware.js";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controller/productController.js";

const router = express.Router();

router.use(protect);

router.post("/api/products", createProduct);

router.get("/api/products", getProducts);

router.get("/api/products/:id", getProductById);

router.put("/api/products/:id", updateProduct);

router.delete("/api/products/:id", deleteProduct);

export default router;
