
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Add Doctor (Admin)
export const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      specialization,
      department,
      qualification,
      experience,
      consultationFee,
      availableDays,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !specialization ||
      !department ||
      !qualification ||
      consultationFee == null
    ) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    const validDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    if (
      !Array.isArray(availableDays) ||
      availableDays.some((day) => !validDays.includes(day))
    ) {
      return res.status(400).json({
        message: "Please provide valid working days",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "doctor",
    });

    try {
      const doctor = await Doctor.create({
        userId: user._id,
        specialization,
        department,
        qualification,
        experience,
        consultationFee,
        availableDays,
        unavailableDates: [],
      });

      res.status(201).json({
        message: "Doctor added successfully",
        doctor,
      });
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// View All Active Doctors
export const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true })
      .populate("userId", "name email");

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Update Doctor's Weekly Working Days
export const updateDoctorAvailability = async (req, res) => {
  try {
    const { availableDays } = req.body;

    const validDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];

    if (
      !Array.isArray(availableDays) ||
      availableDays.some((day) => !validDays.includes(day))
    ) {
      return res.status(400).json({
        message: "Please provide valid working days",
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { availableDays },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({
      message: "Doctor working days updated successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Doctor: Add or Remove Own Leave Dates
export const updateDoctorLeave = async (req, res) => {
  try {
    const { date, action } = req.body;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        message: "Please provide a valid date in YYYY-MM-DD format",
      });
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        message: "Invalid leave date",
      });
    }

    if (!["add", "remove"].includes(action)) {
      return res.status(400).json({
        message: "Action must be add or remove",
      });
    }

    const doctor = await Doctor.findOne({
      userId: req.user.userId,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    if (action === "add") {
      if (!doctor.unavailableDates.includes(date)) {
        doctor.unavailableDates.push(date);
      }
    } else {
      doctor.unavailableDates = doctor.unavailableDates.filter(
        (leaveDate) => leaveDate !== date
      );
    }

    await doctor.save();

    res.json({
      message:
        action === "add"
          ? "Leave date added successfully"
          : "Leave date removed successfully",
      unavailableDates: doctor.unavailableDates,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Deactivate Doctor (Admin)
export const deactivateDoctor = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid doctor ID" });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ message: "Doctor deactivated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
