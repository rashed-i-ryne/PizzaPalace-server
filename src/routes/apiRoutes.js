import express from "express";
import { verifyToken, verifyRole } from "../middlewares/authMiddleware.js";
import {
  getAllPizzas,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
} from "../controllers/pizzaController.js";
import {
  createCodOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// Public menu routes
router.get("/pizzas", getAllPizzas);
router.get("/pizzas/:id", getPizzaById);

// Authenticated user route
router.get("/me", verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Protected vendor/admin menu CRUD routes
router.post("/pizzas", verifyToken, verifyRole("vendor", "admin"), createPizza);
router.patch("/pizzas/:id", verifyToken, verifyRole("vendor", "admin"), updatePizza);
router.delete("/pizzas/:id", verifyToken, verifyRole("vendor", "admin"), deletePizza);

// Customer order routes
router.post("/orders", verifyToken, createCodOrder);
router.get("/orders/my-orders", verifyToken, getMyOrders);

// Vendor/admin kitchen order routes
router.get("/orders", verifyToken, verifyRole("vendor", "admin"), getAllOrders);
router.patch(
  "/orders/:id/status",
  verifyToken,
  verifyRole("vendor", "admin"),
  updateOrderStatus
);

export default router;