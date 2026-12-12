import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

export const createCodOrder = async (req, res, next) => {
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
    const newOrder = {
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items: normalizedItems,
      totalAmount,
      deliveryAddress: deliveryAddress.trim(),
      phone: phone.trim(),
      paymentMethod: "cod",
      paymentStatus: "unpaid",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("orders").insertOne(newOrder);
    res.status(201).json({ _id: result.insertedId, ...newOrder });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const { db } = await connectDB();
    const orders = await db
      .collection("orders")
      .find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { db } = await connectDB();
    const orders = await db
      .collection("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const allowedStatuses = [
      "pending",
      "preparing",
      "out-for-delivery",
      "delivered",
      "cancelled",
    ];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const updates = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    if (status === "delivered") updates.paymentStatus = "paid";

    const { db } = await connectDB();
    const result = await db
      .collection("orders")
      .findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updates },
        { returnDocument: "after" }
      );

    if (!result) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};