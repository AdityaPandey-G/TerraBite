import Group from "../models/Group.js";
import MenuItem from "../models/MenuItem.js";

const cleanGroup = (group) => ({
  id: group._id.toString(),
  code: group.code,
  name: group.name,
  hostel: group.hostel,
  members: group.members.length,
  total: 0,
  status: group.status
});

function makeCode() {
  return `CC${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function getGroups(req, res) {
  try {
    const groups = await Group.find().sort({ createdAt: -1 }).limit(20);
    res.json(groups.map(cleanGroup));
  } catch (error) {
    res.status(500).json({ message: "Could not load groups", error: error.message });
  }
}

export async function createGroup(req, res) {
  try {
    const { name, hostel, userId = "demo-student" } = req.body;
    if (!name?.trim() || !hostel) {
      return res.status(400).json({ message: "Group name and delivery location are required" });
    }

    let code = makeCode();
    while (await Group.exists({ code })) code = makeCode();

    const group = await Group.create({
      code,
      name: name.trim(),
      hostel,
      members: [userId]
    });
    res.status(201).json(cleanGroup(group));
  } catch (error) {
    res.status(500).json({ message: "Could not create group", error: error.message });
  }
}

export async function joinGroup(req, res) {
  try {
    const { code } = req.body;
    const userId = req.body.userId || "demo-student";
    const group = await Group.findOne({ code: String(code || "").trim().toUpperCase() });
    if (!group) return res.status(404).json({ message: "No group found with that invite code" });

    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await group.save();
    }
    res.json(cleanGroup(group));
  } catch (error) {
    res.status(500).json({ message: "Could not join group", error: error.message });
  }
}

export async function getGroupCart(req, res) {
  try {
    const group = await Group.findById(req.params.id).populate("items.menuItemId");
    if (!group) return res.status(404).json({ message: "Group not found" });

    const cart = {};
    for (const entry of group.items) {
      if (!entry.menuItemId) continue;
      const id = entry.menuItemId._id.toString();
      cart[id] = (cart[id] || 0) + entry.quantity;
    }
    res.json({ cart, members: group.members.length });
  } catch (error) {
    res.status(500).json({ message: "Could not load group cart", error: error.message });
  }
}

export async function updateGroupCart(req, res) {
  try {
    const { menuItemId, change, userId = "demo-student" } = req.body;
    if (!menuItemId || ![-1, 1].includes(Number(change))) {
      return res.status(400).json({ message: "A menu item and a change of +1 or -1 are required" });
    }

    const [group, menuItem] = await Promise.all([
      Group.findById(req.params.id),
      MenuItem.findById(menuItemId)
    ]);
    if (!group) return res.status(404).json({ message: "Group not found" });
    if (!menuItem) return res.status(404).json({ message: "Menu item not found" });

    const existing = group.items.find(entry =>
      entry.menuItemId.toString() === menuItemId && entry.addedBy === userId
    );

    if (existing) {
      existing.quantity += Number(change);
      if (existing.quantity <= 0) group.items.pull(existing._id);
    } else if (Number(change) > 0) {
      group.items.push({ menuItemId, quantity: 1, addedBy: userId });
    }

    await group.save();
    return getGroupCart(req, res);
  } catch (error) {
    res.status(500).json({ message: "Could not update group cart", error: error.message });
  }
}
