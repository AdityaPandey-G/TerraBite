import Group from "../models/Group.js";
import Order from "../models/Order.js";

export async function placeOrder(req, res) {
  try {
    const group = await Group.findById(req.params.id).populate("items.menuItemId");
    if (!group) return res.status(404).json({ message: "Group not found" });

    const items = group.items
      .filter(entry => entry.menuItemId && entry.quantity > 0)
      .map(entry => ({
        name: entry.menuItemId.name,
        price: entry.menuItemId.price,
        quantity: entry.quantity,
        addedBy: entry.addedBy
      }));

    if (items.length === 0) return res.status(400).json({ message: "Your group cart is empty" });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery = subtotal > 399 ? 0 : 25;
    const orderCode = `CC${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderCode,
      group: group._id,
      groupName: group.name,
      hostel: group.hostel,
      items,
      subtotal,
      delivery,
      total: subtotal + delivery
    });

    group.items = [];
    group.status = "Order placed";
    await group.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not place order", error: error.message });
  }
}

export async function getOrder(req, res) {
  try {
    const order = await Order.findOne({ orderCode: req.params.orderCode });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Could not load order", error: error.message });
  }
}
