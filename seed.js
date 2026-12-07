import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Listing from './models/Listing.js';
await mongoose.connect(process.env.MONGO_URI);
await User.deleteMany({ email: { $in: ['host@example.com','guest@example.com'] } });
const password = await bcrypt.hash('Password123!', 12);
const host = await User.create({ name: 'Sapphire Host', email: 'host@example.com', password, role: 'host' });
await User.create({ name: 'Demo Guest', email: 'guest@example.com', password, role: 'guest' });
await Listing.deleteMany({ host });
await Listing.insertMany([
 { title:'Coastal Calm Villa', description:'A bright, relaxing villa with a private terrace, comfortable bedrooms and easy access to the beach.', location:'Mahabalipuram, Tamil Nadu', country:'India', pricePerNight:4200, guests:4, bedrooms:2, bathrooms:2, category:'Beachfront', image:'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200', latitude:12.6269, longitude:80.1927, amenities:['Wi-Fi','Kitchen','Air conditioning','Free parking'], host:host._id },
 { title:'City Lights Apartment', description:'Modern apartment with a spacious living area, city views and a fully equipped kitchen.', location:'Chennai, Tamil Nadu', country:'India', pricePerNight:2800, guests:3, bedrooms:1, bathrooms:1, category:'Amazing views', image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200', latitude:13.0827, longitude:80.2707, amenities:['Wi-Fi','Kitchen','Workspace'], host:host._id },
 { title:'Misty Hills Retreat', description:'A peaceful hill stay surrounded by greenery, with a balcony and scenic views.', location:'Ooty, Tamil Nadu', country:'India', pricePerNight:3600, guests:5, bedrooms:2, bathrooms:2, category:'Countryside', image:'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1200', latitude:11.4102, longitude:76.6950, amenities:['Wi-Fi','Garden','Free parking'], host:host._id },
 { title:'Minimal Weekend Studio', description:'A compact and thoughtfully designed studio for a quiet weekend break.', location:'Pondicherry, India', country:'India', pricePerNight:1900, guests:2, bedrooms:1, bathrooms:1, category:'Design', image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200', latitude:11.9416, longitude:79.8083, amenities:['Wi-Fi','Air conditioning','Kitchen'], host:host._id }
]);
console.log('Seed complete. Demo users: host@example.com and guest@example.com / Password123!');
await mongoose.disconnect();
