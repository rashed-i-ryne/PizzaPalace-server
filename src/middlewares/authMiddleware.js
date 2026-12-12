import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.js";

export const verifyToken = async (req, res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({ message: "Unauthorized: Please sign in." });
    }

    if (session.user.isBlocked) {
      return res.status(403).json({ message: "Forbidden: Account is blocked." });
    }

    req.user = session.user;
    req.session = session.session;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session." });
  }
};

export const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: Insufficient permissions." });
    }
    next();
  };
};