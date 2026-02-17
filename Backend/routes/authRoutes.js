// routes/authRoutes.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../Models/User.js';
import BlockedEmail from '../Models/BlockedEmail.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || process.env.ADMIN_TOKEN || "";
if (!JWT_SECRET) throw new Error('Missing JWT_SECRET in .env');

/**
 * POST /api/v1/auth/register
 * - If email exists and has NO passwordHash (stale doc), we backfill the hash and return a token.
 * - If email exists with a hash, we 409.
 */
router.post('/register', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const name = String(req.body.name || '') || email.split('@')[0];

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    if (ADMIN_EMAIL && email === ADMIN_EMAIL.toLowerCase()) {
      return res.status(403).json({ message: 'This email is reserved.' });
    }

    const blocked = await BlockedEmail.exists({ email });
    if (blocked) {
      return res.status(403).json({ message: 'This account is blocked.' });
    }

    const existing = await User.findOne({ email });

    if (existing) {
      if (existing.isBlocked) {
        return res.status(403).json({ message: 'This account is blocked.' });
      }
      // Existing user — see if it’s a stale record without a hash (created by some earlier bug)
      if (!existing.passwordHash) {
        existing.passwordHash = await bcrypt.hash(password, 10);
        existing.name = existing.name || name;
        await existing.save();
        const token = jwt.sign({ userId: existing._id, email: existing.email }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ message: 'Account repaired and registered successfully', token });
      }
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      name,
      passwordHash,
      joinedTournaments: [],
    });

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Registered successfully', token });
  } catch (e) {
    console.error('Register error:', e);
    res.status(500).json({ message: 'Registration failed' });
  }
});

/**
 * POST /api/v1/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    if (ADMIN_EMAIL && ADMIN_PASSWORD && email === ADMIN_EMAIL.toLowerCase()) {
      if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      const token = jwt.sign(
        { userId: "admin", email: ADMIN_EMAIL.toLowerCase(), isAdmin: true },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ message: 'Logged in', token, isAdmin: true });
    }

    const blocked = await BlockedEmail.exists({ email });
    if (blocked) {
      return res.status(403).json({ message: 'This account is blocked.' });
    }

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.passwordHash) {
      // There is a user doc, but it’s broken (no hash) -> can’t login
      return res.status(409).json({
        message: 'Account is missing a password. Please sign up again with this email.',
      });
    }

    if (user.isBlocked) return res.status(403).json({ message: 'This account is blocked.' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid email or password.' });

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Logged in', token });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ message: 'Login failed' });
  }
});

export default router;
