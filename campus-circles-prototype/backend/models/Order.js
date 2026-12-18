import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderCode: { type: String, required: true, unique: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group", required: true },
  groupName: String,
  hostel: String,
  items: [{
    name: String,
    price: Number,
    quantity: Number,
    addedBy: String
  }],
  subtotal: Number,
  delivery: Number,
  total: Number,
  status: { type: String, default: "Confirmed" }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
