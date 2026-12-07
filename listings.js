import { Router } from 'express';
import Listing from '../models/Listing.js';
import Review from '../models/Review.js';
import { protect, hostOnly } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res) => {
  const { q, location, category, minPrice, maxPrice, guests } = req.query;
  const filter = {};
  if (q) filter.$or = [{ title: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }, { location: new RegExp(q, 'i') }];
  if (location) filter.location = new RegExp(location, 'i');
  if (category && category !== 'All') filter.category = category;
  if (minPrice || maxPrice) filter.pricePerNight = { ...(minPrice ? { $gte: Number(minPrice) } : {}), ...(maxPrice ? { $lte: Number(maxPrice) } : {}) };
  if (guests) filter.guests = { $gte: Number(guests) };
  const listings = await Listing.find(filter).populate('host', 'name').sort({ createdAt: -1 });
  const ids = listings.map(x => x._id);
  const stats = await Review.aggregate([{ $match: { listing: { $in: ids } } }, { $group: { _id: '$listing', average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  const byId = new Map(stats.map(s => [String(s._id), s]));
  res.json(listings.map(x => ({ ...x.toObject(), rating: byId.get(String(x._id))?.average || 0, reviewCount: byId.get(String(x._id))?.count || 0 })));
});
router.get('/:id', async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('host', 'name');
  if (!listing) return res.status(404).json({ message: 'Listing not found.' });
  const reviews = await Review.find({ listing: listing._id }).populate('guest', 'name').sort({ createdAt: -1 });
  res.json({ ...listing.toObject(), reviews });
});
router.post('/', protect, hostOnly, async (req, res) => {
  const fields = ['title','description','location','country','pricePerNight','guests','bedrooms','bathrooms','category','image','latitude','longitude','amenities'];
  const data = Object.fromEntries(fields.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  if (!data.title || !data.description || !data.location || !Number(data.pricePerNight)) return res.status(400).json({ message: 'Title, description, location and price are required.' });
  res.status(201).json(await Listing.create({ ...data, host: req.user._id }));
});
router.put('/:id', protect, hostOnly, async (req, res) => {
  const listing = await Listing.findOne({ _id: req.params.id, host: req.user._id });
  if (!listing) return res.status(404).json({ message: 'Listing not found or not yours.' });
  const allowed = ['title','description','location','country','pricePerNight','guests','bedrooms','bathrooms','category','image','latitude','longitude','amenities'];
  allowed.forEach(k => { if (req.body[k] !== undefined) listing[k] = req.body[k]; });
  await listing.save(); res.json(listing);
});
router.delete('/:id', protect, hostOnly, async (req, res) => {
  const listing = await Listing.findOneAndDelete({ _id: req.params.id, host: req.user._id });
  if (!listing) return res.status(404).json({ message: 'Listing not found or not yours.' });
  res.json({ message: 'Listing deleted.' });
});
export default router;
