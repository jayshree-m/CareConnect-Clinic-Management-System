
import Consultation from "../models/Consultation.js";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";

// Add consultation details
export const addConsultation = async (req, res) => {
  try {
    const { appointmentId, notes, diagnosis, prescription } = req.body;

    if (!appointmentId || !notes || !diagnosis) {
      return res.status(400).json({
        message: "Appointment, notes and diagnosis are required",
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user.userId });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      doctorId: doctor._id,
      status: "approved",
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Approved appointment not found",
      });
    }

    const consultation = await Consultation.create({
      appointmentId,
      doctorId: doctor._id,
      patientId: appointment.patientId,
      notes,
      diagnosis,
      prescription,
    });

    appointment.status = "completed";
    await appointment.save();

    res.status(201).json({
      message: "Consultation saved successfully",
      consultation,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// View patient's consultation history
export const getPatientConsultations = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId });

    if (!patient) {
      return res.status(404).json({ message: "Patient profile not found" });
    }

    const consultations = await Consultation.find({
      patientId: patient._id,
    })
      .populate("doctorId")
      .populate("appointmentId")
      .sort({ createdAt: -1 });

    res.json(consultations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
