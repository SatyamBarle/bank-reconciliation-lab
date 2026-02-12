import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bankRoutes from './modules/bank-reconciliation/bank-reconciliation.routes';

dotenv.config();

const app = express();

// ======================================================
// MIDDLEWARES
// ======================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ======================================================
// ROUTES
// ======================================================

// 🔥 IMPORTANT: API PREFIX
// Matches real backend structure style
app.use('/api/bank-reconciliation', bankRoutes);

app.get('/', (_, res) => {
  res.send('🚀 Bank Reconciliation Sandbox Server Running');
});

// ======================================================
// START SERVER
// ======================================================

const start = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error('MONGO_URI missing in .env');
    }

    await mongoose.connect(mongoUri);

    console.log('✅ Mongo connected');

    app.listen(4000, () => {
      console.log('🚀 Server running on http://localhost:4000');
    });
  } catch (err) {
    console.error('❌ Server start failed:', err);
  }
};

start();

/*import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bankRoutes from './modules/bank-reconciliation/bank-reconciliation.routes';
dotenv.config();

const app = express();
app.use(express.json());
app.use('/bank', bankRoutes);

app.get("/", (_, res) => {
  res.send("Bank Reconciliation Feature Server Running");
});

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("✅ Mongo connected");

    app.listen(4000, () => {
      console.log("🚀 Server running on http://localhost:4000");
    });
  } catch (err) {
    console.error(err);
  }
};

start();
*/