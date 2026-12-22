
import express from "express";

import {
  addDoctor,
  getDoctors,
  deactivateDoctor,
  updateDoctorAvailability,
  updateDoctorLeave,
} from "../controllers/doctorController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Anyone can view active doctors
router.get("/", getDoctors);

// Admin: Manage doctors
router.post("/", protect, authorize("admin"), addDoctor);

router.patch(
  "/:id/deactivate",
  protect,
  authorize("admin"),
  deactivateDoctor
);

// Admin: Update doctor's weekly working days
router.patch(
  "/:id/availability",
  protect,
  authorize("admin"),
  updateDoctorAvailability
);

// Doctor: Add or remove personal leave dates
router.patch(
  "/availability/leave",
  protect,
  authorize("doctor"),
  updateDoctorLeave
);

export default router;
