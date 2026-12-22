import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [selectedDays, setSelectedDays] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    department: "",
    qualification: "",
    experience: "",
    consultationFee: "",
    availableDays: [],
  });

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const fetchDoctors = async () => {
    try {
      const response = await api.get("/doctors");
      const data = response.data;
      setDoctors(Array.isArray(data) ? data : data.doctors || []);
    } catch (err) {
      setError("Unable to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDayChange = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((item) => item !== day)
        : [...prev.availableDays, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/doctors", {
        ...form,
        experience: Number(form.experience),
        consultationFee: Number(form.consultationFee),
      });

      setMessage("Doctor account created successfully!");

      setForm({
        name: "",
        email: "",
        password: "",
        specialization: "",
        department: "",
        qualification: "",
        experience: "",
        consultationFee: "",
        availableDays: [],
      });

      await fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create doctor.");
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm("Are you sure you want to deactivate this doctor?")) return;

    try {
      await api.patch(`/doctors/${id}/deactivate`);
      setMessage("Doctor deactivated successfully.");
      await fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to deactivate doctor.");
    }
  };

  const startEditing = (doctor) => {
    setEditingDoctor(doctor._id);
    setSelectedDays(doctor.availableDays || []);
    setError("");
    setMessage("");
  };

  const handleEditDayChange = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((item) => item !== day)
        : [...prev, day]
    );
  };

  const saveAvailability = async (doctorId) => {
    setError("");
    setMessage("");
    setSaving(true);

    try {
      await api.patch(`/doctors/${doctorId}/availability`, {
        availableDays: selectedDays,
      });

      setMessage("Doctor's working days updated successfully!");
      setEditingDoctor(null);
      await fetchDoctors();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update working days."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Doctor Management</h2>
          <p className="text-muted">Add and manage clinic doctors.</p>
        </div>

        <Link to="/admin/dashboard" className="btn btn-outline-primary">
          Back to Dashboard
        </Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm p-4 mb-4">
        <h4 className="mb-3">Add New Doctor</h4>

        <form onSubmit={handleSubmit}>
          <div className="row">
            {[
              ["name", "Full Name", "text"],
              ["email", "Email Address", "email"],
              ["password", "Temporary Password", "password"],
              ["specialization", "Specialization", "text"],
              ["department", "Department", "text"],
              ["qualification", "Qualification", "text"],
              ["experience", "Experience (Years)", "number"],
              ["consultationFee", "Consultation Fee (₹)", "number"],
            ].map(([name, label, type]) => (
              <div className="col-md-6 mb-3" key={name}>
                <label className="form-label fw-semibold">{label}</label>
                <input
                  name={name}
                  type={type}
                  className="form-control"
                  value={form[name]}
                  onChange={handleChange}
                  min={type === "number" ? "0" : undefined}
                  required
                />
              </div>
            ))}
          </div>

          <label className="form-label fw-semibold">Available Days</label>

          <div className="d-flex flex-wrap gap-3 mb-4">
            {days.map((day) => (
              <label key={day} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={form.availableDays.includes(day)}
                  onChange={() => handleDayChange(day)}
                />
                <span className="form-check-label">{day}</span>
              </label>
            ))}
          </div>

          <button className="btn btn-primary" type="submit">
            Create Doctor Account
          </button>
        </form>
      </div>

      <div className="card shadow-sm p-4">
        <h4 className="mb-3">Registered Doctors</h4>

        {loading ? (
          <p>Loading doctors...</p>
        ) : doctors.length === 0 ? (
          <p className="text-muted">No active doctors found.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Department</th>
                  <th>Fee</th>
                  <th>Working Days</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>Dr. {doctor.userId?.name || "Doctor"}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.department}</td>
                    <td>₹{doctor.consultationFee}</td>

                    <td>
                      {editingDoctor === doctor._id ? (
                        <div style={{ minWidth: "180px" }}>
                          {days.map((day) => (
                            <label
                              key={day}
                              className="form-check"
                            >
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={selectedDays.includes(day)}
                                onChange={() => handleEditDayChange(day)}
                              />
                              <span className="form-check-label">{day}</span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <span>
                          {doctor.availableDays?.length
                            ? doctor.availableDays.join(", ")
                            : "Not set"}
                        </span>
                      )}
                    </td>

                    <td>
                      {editingDoctor === doctor._id ? (
                        <div className="d-flex flex-column gap-2">
                          <button
                            className="btn btn-sm btn-success"
                            disabled={saving || selectedDays.length === 0}
                            onClick={() => saveAvailability(doctor._id)}
                          >
                            {saving ? "Saving..." : "Save Days"}
                          </button>

                          <button
                            className="btn btn-sm btn-outline-secondary"
                            disabled={saving}
                            onClick={() => setEditingDoctor(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => startEditing(doctor)}
                          >
                            Edit Days
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeactivate(doctor._id)}
                          >
                            Deactivate
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDoctors;