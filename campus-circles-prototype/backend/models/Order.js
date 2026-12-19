import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderCode: { type: String, required: true, unique: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  orderType: { type: String, enum: ["jam", "bulk"], default: "jam" },
  buyerName: String,
  groupName: String,
  hostel: String,
  items: [{
    name: String,
    price: Number,
    quantity: Number,
    addedBy: String
  }],
  subtotal: Number,
  itemCount: Number,
  discount: { type: Number, default: 0 },
  discountTier: String,
  delivery: Number,
  total: Number,
  status: { type: String, default: "Confirmed" }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
