// middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import User from "../Models/User.js";
import BlockedEmail from "../Models/BlockedEmail.js";
dotenv.config();

const { JWT_SECRET } = process.env;
if (!JWT_SECRET) throw new Error('Missing JWT_SECRET in .env');

export default async function verifyToken(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized: No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id || decoded._id || decoded.userId;
    req.isAdmin = Boolean(decoded?.isAdmin);
    req.email = decoded?.email || "";
    if (!req.userId) return res.status(401).json({ message: 'Unauthorized: Invalid token payload' });

    if (!req.isAdmin) {
      try {
        const user = await User.findById(req.userId).lean();
        if (user?.isBlocked) {
          return res.status(403).json({ message: 'Account is blocked.' });
        }
        const email = String(user?.email || decoded?.email || "").trim().toLowerCase();
        if (email) {
          const blocked = await BlockedEmail.exists({ email });
          if (blocked) return res.status(403).json({ message: 'Account is blocked.' });
        }
      } catch {
        return res.status(403).json({ message: 'Account is blocked.' });
      }
    }
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
}
