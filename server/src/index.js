import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { checkEnv } from './config/env.js';
import { initFirebase } from './config/firebaseAdmin.js';
import authRoutes from './routes/auth.js';
import mobileRoutes from './routes/mobiles.js';
import bannerRoutes from './routes/banners.js';
import offerRoutes from './routes/offers.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';
import statsRoutes from './routes/stats.js';
import { errorHandler } from './middleware/error.js';

checkEnv();
initFirebase();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/mobiles', mobileRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

const port = process.env.PORT || 5000;
await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
