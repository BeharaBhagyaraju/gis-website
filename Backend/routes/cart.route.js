import { addToCart , removeFromCart , getCart , clearCart } from "../controllers/cart.controller.js";
import express from "express";
import { isSurveyor, protect } from "../middleware/auth.js";

const router = express.Router();

// add item to cart

router.post("/add", protect, isSurveyor, addToCart);

// get cart
router.get("/", protect, isSurveyor, getCart);

// remove item from cart
router.delete("/remove/:gadgetId", protect, isSurveyor, removeFromCart);

// clear cart
router.delete("/clear", protect, isSurveyor, clearCart);

export default router;