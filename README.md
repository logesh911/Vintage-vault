# Vintage Vault

A MERN marketplace for vintage products and collectibles.

## Stack
- React + Vite
- Tailwind CSS
- Framer Motion
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcrypt
- Socket.IO
- Cloudinary-ready image upload configuration

## Prerequisites
- Node.js 20+
- npm
- MongoDB Atlas account (or local MongoDB)

## Quick start

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill in `MONGO_URI` and `JWT_SECRET` in `server/.env`.

### 2. Frontend
Open a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Project status
This ZIP is a runnable starter foundation. It includes a responsive marketplace UI, theme switching, product browsing, product detail routes, cart state, authentication API foundations, MongoDB models, order and offer API foundations, and Socket.IO chat foundations. Payment processing is intentionally deferred. Before production, complete the TODOs, configure Cloudinary, add validation/rate limiting, run security tests, and connect a payment provider.

## Main routes
- `/` Home
- `/shop` Marketplace
- `/product/:id` Product details
- `/cart` Cart
- `/login` Login
- `/register` Register
- `/dashboard` Seller dashboard (starter)
- `/messages` Messaging (starter)

## Important
Never commit `.env` files or real secrets. Use a strong JWT secret and restrict CORS origins before deployment.
