import { Router } from "express";
import { placeOrder, getOrder } from "../controllers/orderController.js";

const router = Router();
router.post("/group/:id", placeOrder);
router.get("/:orderCode", getOrder);
export default router;
