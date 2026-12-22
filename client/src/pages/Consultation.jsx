
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../services/api";

function Consultation() {
  const location = useLocation();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    appointmentId: location.state?.appointmentId || "",
    notes: "",
    diagnosis: "",
    prescription: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/doctor");
        const data = response.data;

        const allAppointments = Array.isArray(data)
          ? data
          : data.appointments || [];

        setAppointments(
          allAppointments.filter(
            (appointment) => appointment.status === "approved"
          )
        );
      } catch (err) {
        setError("Unable to load approved appointments.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const selectedAppointment = appointments.find(
    (appointment) => appointment._id === form.appointmentId
  );

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.post("/consultations", form);

      setMessage("Consultation saved successfully!");

      setAppointments((previous) =>
        previous.filter(
          (appointment) => appointment._id !== form.appointmentId
        )
      );

      setForm({
        appointmentId: "",
        notes: "",
        diagnosis: "",
        prescription: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save consultation."
      );
    }
  };

  return (
    <div className="min-vh-100" style={{ background: "#f4f7fb" }}>
      {/* Navigation */}
      <nav className="navbar navbar-dark bg-primary px-4 py-3 shadow-sm">
        <span className="navbar-brand fw-bold">
          CareConnect | Consultation
        </span>

        <Link
          to="/doctor/dashboard"
          className="btn btn-light btn-sm"
        >
          Back to Dashboard
        </Link>
      </nav>

      <div className="container py-5" style={{ maxWidth: "900px" }}>
        <div className="mb-4">
          <h2 className="fw-bold">Patient Consultation</h2>
          <p className="text-muted">
            Record patient diagnosis, consultation notes and prescription.
          </p>
        </div>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        <div className="card border-0 shadow-sm p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            {/* Appointment Selection */}
            <h5 className="fw-bold mb-3">
              1. Select Appointment
            </h5>

            <div className="mb-4">
              <label className="form-label fw-semibold">
                Approved Appointment
              </label>

              <select
                name="appointmentId"
                className="form-select"
                value={form.appointmentId}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="">
                  {loading
                    ? "Loading appointments..."
                    : "Select an appointment"}
                </option>

                {appointments.map((appointment) => (
                  <option
                    key={appointment._id}
                    value={appointment._id}
                  >
                    {appointment.patientId?.userId?.name || "Patient"} -
                    {" "}
                    {new Date(
                      appointment.appointmentDate
                    ).toLocaleDateString()}
                    {" "}at {appointment.appointmentTime}
                  </option>
                ))}
              </select>

              {!loading && appointments.length === 0 && (
                <small className="text-muted">
                  No approved appointments available.
                </small>
              )}
            </div>

            {/* Patient Information */}
            {selectedAppointment && (
              <div className="bg-light rounded p-3 mb-4">
                <h5 className="fw-bold mb-3">
                  2. Patient Information
                </h5>

                <p className="mb-2">
                  <strong>Name: </strong>
                  {selectedAppointment.patientId?.userId?.name ||
                    "Patient information unavailable"}
                </p>

                <p className="mb-2">
                  <strong>Email: </strong>
                  {selectedAppointment.patientId?.userId?.email ||
                    "Not available"}
                </p>

                <p className="mb-2">
                  <strong>Phone: </strong>
                  {selectedAppointment.patientId?.phone ||
                    "Not available"}
                </p>

                <p className="mb-2">
                  <strong>Appointment Date: </strong>
                  {new Date(
                    selectedAppointment.appointmentDate
                  ).toLocaleDateString()}
                </p>

                <p className="mb-0">
                  <strong>Reason for Visit: </strong>
                  {selectedAppointment.reason || "Not provided"}
                </p>
              </div>
            )}

            {/* Consultation Notes */}
            <h5 className="fw-bold mb-3">
              3. Consultation Details
            </h5>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Consultation Notes
              </label>

              <textarea
                name="notes"
                className="form-control"
                rows="4"
                value={form.notes}
                onChange={handleChange}
                placeholder="Enter observations and consultation details..."
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Diagnosis
              </label>

              <textarea
                name="diagnosis"
                className="form-control"
                rows="3"
                value={form.diagnosis}
                onChange={handleChange}
                placeholder="Enter diagnosis..."
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">
                Demo Prescription
              </label>

              <textarea
                name="prescription"
                className="form-control"
                rows="4"
                value={form.prescription}
                onChange={handleChange}
                placeholder="Enter demo prescription details..."
              />
            </div>

            {/* Submit */}
            <div className="d-flex flex-wrap gap-2">
              <button
                type="submit"
                className="btn btn-primary px-4"
                disabled={
                  loading ||
                  appointments.length === 0 ||
                  !form.appointmentId
                }
              >
                Save Consultation
              </button>

              <Link
                to="/doctor/dashboard"
                className="btn btn-outline-secondary px-4"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Consultation;
