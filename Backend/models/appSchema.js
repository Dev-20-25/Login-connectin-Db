// models/App.js
import mongoose from "mongoose";

const appSchema = new mongoose.Schema({
  name: { type: String, required: true },  // App/Website name
  type: { type: String, enum: ["exe", "website"], required: true }, // exe OR website
  url: { type: String },  // only if type = "website"
  filePath: { type: String }, // only if type = "exe"
  icon: { type: String }, // icon path or URL
}, { timestamps: true });

export const App = mongoose.model("App", appSchema);
