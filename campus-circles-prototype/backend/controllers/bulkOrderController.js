import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";

const tiers = [
  { min: 40, rate: 0.25, label: "Tier 3" },
  { min: 20, rate: 0.15, label: "Tier 2" },
  { min: 10, rate: 0.1, label: "Tier 1" }
];

export async function placeBulkOrder(req, res) {
  try {
    const { items, buyerName = "Student", hostel = "Boys Hostel 2" } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Add items to your bulk order" });
    }
    const ids = items.map(item => item.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: ids } });
    const byId = new Map(menuItems.map(item => [item._id.toString(), item]));
    const orderItems = items.map(entry => {
      const menuItem = byId.get(String(entry.menuItemId));
      const quantity = Number(entry.quantity);
      if (!menuItem || !Number.isInteger(quantity) || quantity < 1) throw new Error("Invalid menu item or quantity");
      return { name: menuItem.name, price: menuItem.price, quantity, addedBy: buyerName };
    });
    const itemCount = orderItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tier = tiers.find(candidate => itemCount >= candidate.min);
    const discount = Math.round(subtotal * (tier?.rate || 0));
    const delivery = subtotal - discount > 399 ? 0 : 25;
    const order = await Order.create({
      orderCode: `CC${Date.now().toString().slice(-6)}`,
      orderType: "bulk",
      buyerName,
      hostel,
      items: orderItems,
      itemCount,
      subtotal,
      discount,
      discountTier: tier?.label || "No discount",
      delivery,
      total: subtotal - discount + delivery
    });
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not place bulk order" });
  }
}
