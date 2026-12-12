import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/config/auth.js";
import { connectDB } from "./src/config/db.js";
import { verifyToken } from "./src/middlewares/authMiddleware.js";
import {
  createCheckoutSession,
  verifyCheckoutSession,
  handleStripeWebhook,
} from "./src/controllers/stripeController.js";
import apiRoutes from "./src/routes/apiRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:3000",
  "https://pizzapalace-chi.vercel.app",
  process.env.CLIENT_URL?.trim().replace(/\/$/, ""),
].filter(Boolean);

// 1. CORS must allow credentials for Better Auth cookies
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// 2. Stripe Webhook MUST receive raw Buffer BEFORE express.json()
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);

// 3. Better Auth Handler MUST run BEFORE express.json()
app.all(/^\/api\/auth\/.*/, toNodeHandler(auth));

// 4. JSON parser for all remaining REST APIs
app.use(express.json());

// 5. Stripe Checkout & Session Verification routes
app.post("/api/stripe/create-checkout-session", verifyToken, createCheckoutSession);
app.get("/api/stripe/verify-session/:sessionId", verifyToken, verifyCheckoutSession);

// 6. Application REST API routes
app.use("/api", apiRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "PizzaPalace API" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

await connectDB();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});