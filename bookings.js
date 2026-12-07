import { Router } from 'express';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.post('/', protect, async (req, res) => {
  const { listingId, checkIn, checkOut, guests } = req.body;
  const start = new Date(checkIn), end = new Date(checkOut);
  if (!listingId || !checkIn || !checkOut || Number.isNaN(+start) || Number.isNaN(+end) || end <= start) return res.status(400).json({ message: 'Choose valid check-in and check-out dates.' });
  if (start < new Date(new Date().setHours(0,0,0,0))) return res.status(400).json({ message: 'Check-in cannot be in the past.' });
  const listing = await Listing.findById(listingId);
  if (!listing) return res.status(404).json({ message: 'Listing not found.' });
  if (Number(guests) < 1 || Number(guests) > listing.guests) return res.status(400).json({ message: `This stay allows 1–${listing.guests} guests.` });
  const conflict = await Booking.findOne({ listing: listingId, status: 'confirmed', checkIn: { $lt: end }, checkOut: { $gt: start } });
  if (conflict) return res.status(409).json({ message: 'Those dates are already booked. Please choose different dates.' });
  const nights = Math.ceil((end - start) / 86400000);
  const booking = await Booking.create({ listing: listingId, guest: req.user._id, checkIn: start, checkOut: end, guests: Number(guests), totalPrice: nights * listing.pricePerNight });
  res.status(201).json(await booking.populate('listing'));
});
router.get('/mine', protect, async (req, res) => res.json(await Booking.find({ guest: req.user._id }).populate('listing').sort({ createdAt: -1 })));
router.get('/host', protect, async (req, res) => {
  const listings = await Listing.find({ host: req.user._id }).select('_id');
  res.json(await Booking.find({ listing: { $in: listings.map(x => x._id) } }).populate('listing guest').sort({ createdAt: -1 }));
});
router.patch('/:id/cancel', protect, async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, guest: req.user._id, status: 'confirmed' });
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.checkIn <= new Date()) return res.status(400).json({ message: 'A stay that has started cannot be cancelled here.' });
  booking.status = 'cancelled'; await booking.save(); res.json(booking);
});
export default router;
