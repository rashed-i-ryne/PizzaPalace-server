import { connectDB } from "../config/db.js";

export const getItems = async (req, res, next) => {
  try {
    const { db } = await connectDB();
    const items = await db.collection("items").find({}).sort({ createdAt: -1 }).toArray();
    res.json(items);
  } catch (error) {
    next(error);
  }
};

export const createItem = async (req, res, next) => {
  try {
    const { title, price, description } = req.body;
    if (!title || price === undefined) {
      return res.status(400).json({ message: "Title and price are required." });
    }

    const { db } = await connectDB();
    const newItem = {
      title,
      price: Number(price),
      description: description || "",
      ownerId: req.user.id,
      ownerEmail: req.user.email,
      createdAt: new Date(),
    };

    const result = await db.collection("items").insertOne(newItem);
    res.status(201).json({ _id: result.insertedId, ...newItem });
  } catch (error) {
    next(error);
  }
};