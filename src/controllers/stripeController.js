import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res, next) => {
  try {
    const clientUrl = process.env.CLIENT_URL?.replace(/\/$/, "") || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: req.user.email,
      metadata: {
        userId: req.user.id,
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Pro Plan Upgrade",
              description: "Unlock premium features on your account",
            },
            unit_amount: 1999,
          },
          quantity: 1,
        },
      ],
      success_url: `${clientUrl}/dashboard?upgrade=success`,
      cancel_url: `${clientUrl}/dashboard?upgrade=cancelled`,
    });

    res.json({ url: session.url });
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
    const userId = session.metadata?.userId;

    if (userId) {
      const { db } = await connectDB();
      const query = ObjectId.isValid(userId)
        ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
        : { id: userId };

      await db.collection("user").updateOne(query, {
        $set: {
          subscriptionPlan: "pro",
          updatedAt: new Date(),
        },
      });
    }
  }

  res.json({ received: true });
};