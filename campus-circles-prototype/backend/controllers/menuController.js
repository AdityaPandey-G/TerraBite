import MenuItem from "../models/MenuItem.js";
import { starterMenu } from "../data/menu.js";

export async function getMenu(req, res) {
  try {
    let items = await MenuItem.find().sort({ createdAt: 1 });
    if (items.length === 0) {
      items = await MenuItem.insertMany(starterMenu);
    }
    res.json(items.map(item => ({ ...item.toObject(), id: item._id.toString() })));
  } catch (error) {
    res.status(500).json({ message: "Could not load menu", error: error.message });
  }
}
