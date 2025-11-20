import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// MongoDB Connection
export async function connectMongo() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    throw err;
  }
}

// Button Schema
const buttonSchema = new mongoose.Schema({
  buttonId: Number,
  label: String,
  url: String,
  allowedDepartments: [String]   // ✅ Now will match
});

export const Button = mongoose.model('Button', buttonSchema, 'buttons');

