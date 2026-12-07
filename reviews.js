import { Router } from 'express';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.get('/listing/:listingId', async (req, res) => res.json(await Review.find({ listing: req.params.listingId }).populate('guest','name').sort({ createdAt: -1 })));
router.post('/', protect, async (req, res) => {
  const { bookingId, rating, comment } = req.body;
  const booking = await Booking.findOne({ _id: bookingId, guest: req.user._id, status: 'confirmed', checkOut: { $lte: new Date() } });
  if (!booking) return res.status(400).json({ message: 'Only guests with a completed stay can review.' });
  if (Number(rating) < 1 || Number(rating) > 5 || !comment?.trim()) return res.status(400).json({ message: 'Give a rating and write a comment.' });
  try { res.status(201).json(await Review.create({ listing: booking.listing, guest: req.user._id, booking: booking._id, rating: Number(rating), comment: comment.trim() })); }
  catch { res.status(409).json({ message: 'This booking already has a review.' }); }
});
export default router;
