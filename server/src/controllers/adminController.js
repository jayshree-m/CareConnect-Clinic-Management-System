
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      completedAppointments,
      recentAppointments,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "completed" }),
      Appointment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("patientId")
        .populate({
          path: "doctorId",
          populate: { path: "userId", select: "name" },
        }),
    ]);

    res.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      completedAppointments,
      recentAppointments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all registered patients (Admin only)
export const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate({
        path: "userId",
        select: "name email role",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: patients.length,
      patients,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
