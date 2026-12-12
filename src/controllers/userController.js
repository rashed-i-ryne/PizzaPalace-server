import { ObjectId } from "mongodb";
import { connectDB } from "../config/db.js";

const buildUserQuery = (id) => {
  if (ObjectId.isValid(id)) {
    return { $or: [{ _id: new ObjectId(id) }, { id }] };
  }
  return { id };
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { db } = await connectDB();
    const { search, role } = req.query;

    const filter = {};
    if (role && role !== "all") {
      filter.role = role;
    }
    if (search?.trim()) {
      const regex = { $regex: search.trim(), $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await db
      .collection("user")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    const sanitized = users.map((user) => ({
      _id: user._id.toString(),
      id: user.id || user._id.toString(),
      name: user.name || "Unnamed User",
      email: user.email,
      image: user.image || "",
      role: user.role || "customer",
      isBlocked: Boolean(user.isBlocked),
      createdAt: user.createdAt,
    }));

    res.json(sanitized);
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["customer", "vendor", "admin"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role selected." });
    }

    const { db } = await connectDB();
    const query = buildUserQuery(id);
    const existing = await db.collection("user").findOne(query);

    if (!existing) {
      return res.status(404).json({ message: "User not found." });
    }

    const existingId = existing._id.toString();
    if (existingId === req.user.id || existing.id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot change your own admin role." });
    }

    await db
      .collection("user")
      .updateOne(query, { $set: { role, updatedAt: new Date() } });

    res.json({
      _id: existingId,
      id: existing.id || existingId,
      name: existing.name,
      email: existing.email,
      image: existing.image || "",
      role,
      isBlocked: Boolean(existing.isBlocked),
      createdAt: existing.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserBlock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    if (typeof isBlocked !== "boolean") {
      return res
        .status(400)
        .json({ message: "isBlocked must be a boolean value." });
    }

    const { db } = await connectDB();
    const query = buildUserQuery(id);
    const existing = await db.collection("user").findOne(query);

    if (!existing) {
      return res.status(404).json({ message: "User not found." });
    }

    const existingId = existing._id.toString();
    if (existingId === req.user.id || existing.id === req.user.id) {
      return res
        .status(400)
        .json({ message: "You cannot block your own admin account." });
    }

    await db
      .collection("user")
      .updateOne(query, { $set: { isBlocked, updatedAt: new Date() } });

    // Revoke active Better Auth sessions immediately when blocking a user
    if (isBlocked) {
      const sessionFilters = [{ userId: existingId }];
      if (existing.id) sessionFilters.push({ userId: existing.id });
      if (ObjectId.isValid(existingId)) {
        sessionFilters.push({ userId: new ObjectId(existingId) });
      }
      await db.collection("session").deleteMany({ $or: sessionFilters });
    }

    res.json({
      _id: existingId,
      id: existing.id || existingId,
      name: existing.name,
      email: existing.email,
      image: existing.image || "",
      role: existing.role || "customer",
      isBlocked,
      createdAt: existing.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminStats = async (req, res, next) => {
  try {
    const { db } = await connectDB();

    const [totalUsers, blockedUsers, totalPizzas, orders] = await Promise.all([
      db.collection("user").countDocuments(),
      db.collection("user").countDocuments({ isBlocked: true }),
      db.collection("pizzas").countDocuments(),
      db.collection("orders").find({}).toArray(),
    ]);

    const totalRevenue = Number(
      orders
        .filter((order) => order.status !== "cancelled")
        .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
        .toFixed(2)
    );

    res.json({
      totalUsers,
      blockedUsers,
      totalPizzas,
      totalOrders: orders.length,
      totalRevenue,
    });
  } catch (error) {
    next(error);
  }
};