import mongoose from "mongoose";

const groupSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  hostel: { type: String, required: true },
  members: [{ type: String }],
  status: { type: String, default: "Ordering now" },
  items: [{
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    quantity: { type: Number, default: 0, min: 0 },
    addedBy: { type: String, default: "Student" }
  }]
}, { timestamps: true });

export default mongoose.model("Group", groupSchema);
