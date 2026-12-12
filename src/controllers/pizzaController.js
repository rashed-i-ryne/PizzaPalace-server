import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

export const getAllPizzas = async (req, res, next) => {
  try {
    const { db } = await connectDB();
    const { category, search } = req.query;

    const filter = {};
    if (category && category !== "All") {
      filter.category = category;
    }
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const pizzas = await db
      .collection("pizzas")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    res.json(pizzas);
  } catch (error) {
    next(error);
  }
};

export const getPizzaById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const { db } = await connectDB();
    const pizza = await db.collection("pizzas").findOne({ _id: new ObjectId(id) });

    if (!pizza) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    res.json(pizza);
  } catch (error) {
    next(error);
  }
};

export const createPizza = async (req, res, next) => {
  try {
    const { name, category, size, price, image, toppings, description } = req.body;

    if (!name || price === undefined || !image) {
      return res
        .status(400)
        .json({ message: "Name, price, and pizza image are required." });
    }

    const { db } = await connectDB();
    const newPizza = {
      name: name.trim(),
      category: category || "Classic",
      size: size || "Medium (12\")",
      price: Number(price),
      image,
      toppings: Array.isArray(toppings)
        ? toppings
        : typeof toppings === "string" && toppings.trim()
        ? toppings.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
      description: description?.trim() || "",
      createdBy: req.user.id,
      creatorEmail: req.user.email,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("pizzas").insertOne(newPizza);
    res.status(201).json({ _id: result.insertedId, ...newPizza });
  } catch (error) {
    next(error);
  }
};

export const updatePizza = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const { db } = await connectDB();
    const existing = await db.collection("pizzas").findOne({ _id: new ObjectId(id) });

    if (!existing) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    if (req.user.role !== "admin" && existing.createdBy !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Forbidden: You can only edit your own menu items." });
    }

    const { name, category, size, price, image, toppings, description } = req.body;
    const updates = {
      ...(name !== undefined && { name: name.trim() }),
      ...(category !== undefined && { category }),
      ...(size !== undefined && { size }),
      ...(price !== undefined && { price: Number(price) }),
      ...(image !== undefined && { image }),
      ...(description !== undefined && { description: description.trim() }),
      ...(toppings !== undefined && {
        toppings: Array.isArray(toppings)
          ? toppings
          : toppings.split(",").map((t) => t.trim()).filter(Boolean),
      }),
      updatedAt: new Date(),
    };

    await db
      .collection("pizzas")
      .updateOne({ _id: new ObjectId(id) }, { $set: updates });

    const updatedPizza = await db
      .collection("pizzas")
      .findOne({ _id: new ObjectId(id) });

    res.json(updatedPizza);
  } catch (error) {
    next(error);
  }
};

export const deletePizza = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid pizza ID." });
    }

    const { db } = await connectDB();
    const existing = await db.collection("pizzas").findOne({ _id: new ObjectId(id) });

    if (!existing) {
      return res.status(404).json({ message: "Pizza not found." });
    }

    if (req.user.role !== "admin" && existing.createdBy !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Forbidden: You can only delete your own menu items." });
    }

    await db.collection("pizzas").deleteOne({ _id: new ObjectId(id) });
    res.json({ message: "Pizza deleted successfully.", id });
  } catch (error) {
    next(error);
  }
};