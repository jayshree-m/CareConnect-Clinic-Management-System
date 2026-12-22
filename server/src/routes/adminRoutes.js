
import express from "express";
import {
  getAdminDashboard,
  getAllPatients,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect, authorize("admin"), getAdminDashboard);

router.get("/patients", protect, authorize("admin"), getAllPatients);

export default router;
