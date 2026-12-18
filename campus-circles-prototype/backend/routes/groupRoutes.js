import { Router } from "express";
import {
  getGroups, createGroup, joinGroup, getGroupCart, updateGroupCart
} from "../controllers/groupController.js";

const router = Router();
router.get("/", getGroups);
router.post("/", createGroup);
router.post("/join", joinGroup);
router.get("/:id/cart", getGroupCart);
router.patch("/:id/cart", updateGroupCart);
export default router;
