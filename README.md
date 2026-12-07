# Sapphire Stay — Airbnb-style full-stack clone

A student capstone implementation based on the supplied SapphireIQ brief. It includes:
- JWT registration/login and guest/host roles
- Listing CRUD, search and filters
- Booking date validation and overlap prevention
- Reviews for completed stays
- Host dashboard
- Map-ready listing coordinates (OpenStreetMap link; optional Google Maps key)
- React responsive frontend and Express REST API

## Stack
React + Vite, Node.js + Express, MongoDB + Mongoose, JWT, Axios.

## Requirements
Node.js 18+, MongoDB (local or Atlas).

## Run locally
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
2. In a terminal:
   ```bash
   cd server
   npm install
   npm run seed
   npm run dev
   ```
3. In another terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
4. Open the Vite URL shown (normally http://localhost:5173).

Demo accounts after seeding:
- Host: `host@example.com` / `Password123!`
- Guest: `guest@example.com` / `Password123!`

The API runs on http://localhost:5000. Set `VITE_API_URL` in `client/.env` only if using another API URL.

## Important
This is an educational clone, not the Airbnb service. It does not process real payments. Bookings are confirmed in the database after availability validation. For production, add email verification, rate limiting, stronger validation, image storage (Cloudinary/S3), payment provider integration, logging, tests, and secure deployment secrets.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/listings`, `GET /api/listings/:id`, `POST /api/listings`, `PUT /api/listings/:id`, `DELETE /api/listings/:id`
- `POST /api/bookings`, `GET /api/bookings/mine`, `GET /api/bookings/host`
- `POST /api/reviews`, `GET /api/reviews/listing/:listingId`
