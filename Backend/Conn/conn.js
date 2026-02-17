import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

export default async function connectDB() {
  const uri = process.env.MONGODB_URI; // ✅ correct key
  if (!uri) throw new Error('MONGODB_URI is not set in .env');

  try {
    await mongoose.connect(uri, {
      // Mongoose 7/8: no need for useNewUrlParser/useUnifiedTopology
      // serverSelectionTimeoutMS: 10000, // optional
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err?.message || err);
    throw err; // let the caller decide whether to exit
  }
}
