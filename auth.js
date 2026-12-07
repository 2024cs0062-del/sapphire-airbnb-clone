import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const issue = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Enter name, email and a password of at least 8 characters.' });
    if (!['guest','host'].includes(role || 'guest')) return res.status(400).json({ message: 'Invalid role.' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email is already registered.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: role || 'guest' });
    res.status(201).json({ token: issue(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ message: 'Could not create account.' }); }
});
router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: issue(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
});
router.get('/me', protect, (req, res) => res.json({ user: req.user }));
export default router;
