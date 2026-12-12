import express from "express";
import { verifyToken, verifyRole } from "../middlewares/authMiddleware.js";
import {
  getAllPizzas,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
} from "../controllers/pizzaController.js";

const router = express.Router();

// Public menu routes
router.get("/pizzas", getAllPizzas);
router.get("/pizzas/:id", getPizzaById);

// Authenticated user profile route
router.get("/me", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Protected vendor/admin CRUD routes
router.post("/pizzas", verifyToken, verifyRole("vendor", "admin"), createPizza);
router.patch("/pizzas/:id", verifyToken, verifyRole("vendor", "admin"), updatePizza);
router.delete("/pizzas/:id", verifyToken, verifyRole("vendor", "admin"), deletePizza);

export default router;