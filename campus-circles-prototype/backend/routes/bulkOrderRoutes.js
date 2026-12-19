import { Router } from "express";
import { placeBulkOrder } from "../controllers/bulkOrderController.js";

const router = Router();
router.post("/", placeBulkOrder);
export default router;
