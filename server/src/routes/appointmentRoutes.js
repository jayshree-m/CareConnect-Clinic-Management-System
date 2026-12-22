
import express from "express";

import {
  bookAppointment,
  getPatientAppointments,
  cancelAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAllAppointments,
} from "../controllers/appointmentController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Patient routes
router.post("/", protect, authorize("patient"), bookAppointment);
router.get("/patient", protect, authorize("patient"), getPatientAppointments);
router.patch("/:id/cancel", protect, authorize("patient"), cancelAppointment);

// Doctor routes
router.get("/doctor", protect, authorize("doctor"), getDoctorAppointments);
router.patch("/:id/status", protect, authorize("doctor"), updateAppointmentStatus);

// Admin routes
router.get("/admin/all", protect, authorize("admin"), getAllAppointments);

export default router;
