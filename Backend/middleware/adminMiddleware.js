// middleware/adminMiddleware.js
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const { JWT_SECRET, ADMIN_EMAIL } = process.env;
if (!JWT_SECRET) throw new Error("Missing JWT_SECRET in .env");

export default function verifyAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized: No token" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const isAdmin =
      Boolean(decoded?.isAdmin) ||
      (ADMIN_EMAIL && String(decoded?.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase());

    if (!isAdmin) return res.status(403).json({ message: "Forbidden: Admins only" });

    req.userId = decoded.id || decoded._id || decoded.userId || "admin";
    req.isAdmin = true;
    req.email = decoded.email || "";
    next();
  } catch (e) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
}
