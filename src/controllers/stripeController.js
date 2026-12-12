import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res, next) => {
  try {
    const { items, deliveryAddress, phone } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }
    if (!deliveryAddress?.trim() || !phone?.trim()) {
      return res
        .status(400)
        .json({ message: "Delivery address and phone number are required." });
    }

    const normalizedItems = items.map((item) => ({
      pizzaId: item._id,
      name: item.name,
      image: item.image,
      size: item.size,
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));

    const totalAmount = Number(
      normalizedItems
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
        .toFixed(2)
    );

    const { db } = await connectDB();
    const orderDoc = {
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items: normalizedItems,
      totalAmount,
      deliveryAddress: deliveryAddress.trim(),
      phone: phone.trim(),
      paymentMethod: "stripe",
      paymentStatus: "unpaid",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertResult = await db.collection("orders").insertOne(orderDoc);
    const orderId = insertResult.insertedId.toString();
    const clientUrl =
      process.env.CLIENT_URL?.trim().replace(/\/$/, "") || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],
      mode: "payment",
      customer_email: req.user.email,
      metadata: {
        orderId,
        userId: req.user.id,
      },
      line_items: normalizedItems.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: `${item.name} (${item.size})`,
            images: item.image ? [item.image] : [],
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      success_url: `${clientUrl}/orders?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/cart?payment=cancelled`,
    });

    await db
      .collection("orders")
      .updateOne(
        { _id: insertResult.insertedId },
        { $set: { stripeSessionId: session.id } }
      );

    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
};

export const verifyCheckoutSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment not completed yet." });
    }

    const orderId = session.metadata?.orderId;
    if (orderId && ObjectId.isValid(orderId)) {
      const { db } = await connectDB();
      await db.collection("orders").updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            paymentStatus: "paid",
            status: "preparing",
            updatedAt: new Date(),
          },
        }
      );
    }

    res.json({ verified: true, orderId });
  } catch (error) {
    next(error);
  }
};

export const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId && ObjectId.isValid(orderId)) {
      const { db } = await connectDB();
      await db.collection("orders").updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            paymentStatus: "paid",
            status: "preparing",
            updatedAt: new Date(),
          },
        }
      );
    }
  }

  res.json({ received: true });
};