
import express from "express";

import {
  addConsultation,
  getPatientConsultations,
} from "../controllers/consultationController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Doctor adds consultation
router.post("/", protect, authorize("doctor"), addConsultation);

// Patient views consultation history
router.get("/patient", protect, authorize("patient"), getPatientConsultations);

export default router;
