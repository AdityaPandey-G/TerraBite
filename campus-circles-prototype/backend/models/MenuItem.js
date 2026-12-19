import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  restaurant: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  time: { type: String, default: "20-25 min" },
  tag: { type: String, default: "Popular" },
  emoji: { type: String, default: "🍽️" },
  category: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model("MenuItem", menuItemSchema);
