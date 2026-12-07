import mongoose from 'mongoose';
const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  country: { type: String, default: 'India' },
  pricePerNight: { type: Number, required: true, min: 1 },
  guests: { type: Number, default: 2, min: 1 },
  bedrooms: { type: Number, default: 1, min: 1 },
  bathrooms: { type: Number, default: 1, min: 1 },
  category: { type: String, default: 'Amazing views' },
  image: { type: String, default: '' },
  latitude: Number,
  longitude: Number,
  amenities: [{ type: String }],
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export default mongoose.model('Listing', listingSchema);
