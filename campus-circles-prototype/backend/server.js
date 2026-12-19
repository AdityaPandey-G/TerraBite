import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import menuRoutes from "./routes/menuRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import bulkOrderRoutes from "./routes/bulkOrderRoutes.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Campus Circles API is running" });
});

app.use("/api/menu", menuRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/bulk-orders", bulkOrderRoutes);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
