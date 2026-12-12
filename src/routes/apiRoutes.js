import express from "express";
import { verifyToken, verifyRole } from "../middlewares/authMiddleware.js";
import { getItems, createItem } from "../controllers/itemController.js";

const router = express.Router();

// Public routes
router.get("/items", getItems);

// Protected routes (any authenticated user)
router.get("/me", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Role-restricted route (vendor or admin)
router.post("/items", verifyToken, verifyRole("vendor", "admin"), createItem);

export default router;