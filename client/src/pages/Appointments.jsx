
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Appointments() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({
    doctorId: "",
    appointmentDate: "",
    appointmentTime: "",
    reason: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  // Get tomorrow's date in local YYYY-MM-DD format
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minDate = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");

  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === form.doctorId
  );

  const availableDays = selectedDoctor?.availableDays || [];
  const unavailableDates = selectedDoctor?.unavailableDates || [];

  const selectedDay = form.appointmentDate
    ? weekdays[
        new Date(`${form.appointmentDate}T00:00:00Z`).getUTCDay()
      ]
    : "";

  const isWorkingDay = availableDays.includes(selectedDay);

  const isLeaveDate = unavailableDates.includes(form.appointmentDate);

  const fetchData = async () => {
    try {
      setError("");

      const [doctorResponse, appointmentResponse] = await Promise.all([
        api.get("/doctors"),
        api.get("/appointments/patient"),
      ]);

      const doctorData = doctorResponse.data;

      setDoctors(
        Array.isArray(doctorData)
          ? doctorData
          : doctorData.doctors || []
      );

      setAppointments(
        Array.isArray(appointmentResponse.data)
          ? appointmentResponse.data
          : appointmentResponse.data.appointments || []
      );
    } catch (err) {
      setError("Unable to load appointment information.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "doctorId"
        ? { appointmentDate: "", appointmentTime: "" }
        : {}),
    }));

    setMessage("");
    setError("");
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!selectedDoctor) {
      setError("Please select a doctor.");
      return;
    }

    if (!isWorkingDay) {
      setError(
        `Doctor is not available on ${selectedDay}. Please select a working day.`
      );
      return;
    }

    if (isLeaveDate) {
      setError(
        "Doctor is unavailable on the selected date. Please choose another date."
      );
      return;
    }

    try {
      setLoading(true);

      await api.post("/appointments", form);

      setMessage("Appointment booked successfully!");

      setForm({
        doctorId: "",
        appointmentDate: "",
        appointmentTime: "",
        reason: "",
      });

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      setMessage("");
      setError("");

      await api.patch(`/appointments/${id}/cancel`);

      setMessage("Appointment cancelled successfully.");

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Cancellation failed."
      );
    }
  };

  return (
    <div
      className="min-vh-100 py-4"
      style={{ background: "#f4f7fb" }}
    >
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">Appointments</h2>

          <Link
            to="/patient/dashboard"
            className="btn btn-outline-primary"
          >
            Back to Dashboard
          </Link>
        </div>

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {/* Booking Form */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h4 className="fw-bold mb-3">Book an Appointment</h4>

          <form onSubmit={handleBooking}>
            {/* Doctor Selection */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Select Doctor
              </label>

              <select
                name="doctorId"
                className="form-select"
                value={form.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a doctor</option>

                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    Dr. {doctor.userId?.name || "Doctor"} -{" "}
                    {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor Availability Information */}
            {selectedDoctor && (
              <div className="alert alert-light border mb-4">
                <h6 className="fw-bold">
                  Dr. {selectedDoctor.userId?.name}'s Availability
                </h6>

                <p className="mb-2">
                  <strong>Working Days:</strong>
                </p>

                <div className="d-flex flex-wrap gap-2 mb-3">
                  {weekdays.slice(1).concat("Sunday").map((day) => (
                    <span
                      key={day}
                      className={`badge ${
                        availableDays.includes(day)
                          ? "bg-success"
                          : "bg-secondary"
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>

                <p className="mb-1">
                  <strong>Unavailable / Leave Dates:</strong>
                </p>

                {unavailableDates.length === 0 ? (
                  <span className="text-muted">
                    No leave dates currently scheduled.
                  </span>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {[...unavailableDates].sort().map((date) => (
                      <span
                        key={date}
                        className="badge bg-danger"
                      >
                        {new Date(
                          `${date}T00:00:00`
                        ).toLocaleDateString()}
                      </span>
                    ))}
                  </div>
                )}

                <p className="small text-muted mt-3 mb-0">
                  Please select a future date that falls on one of
                  the doctor's working days and is not a leave date.
                </p>
              </div>
            )}

            {/* Date and Time */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Appointment Date
                </label>

                <input
                  type="date"
                  name="appointmentDate"
                  className="form-control"
                  min={minDate}
                  value={form.appointmentDate}
                  onChange={handleChange}
                  disabled={!selectedDoctor}
                  required
                />

                {form.appointmentDate && (
                  <div className="mt-2">
                    {isLeaveDate ? (
                      <span className="text-danger small fw-semibold">
                        Doctor is on leave on this date.
                      </span>
                    ) : isWorkingDay ? (
                      <span className="text-success small fw-semibold">
                        Doctor works on {selectedDay}.
                      </span>
                    ) : (
                      <span className="text-danger small fw-semibold">
                        Doctor does not work on {selectedDay}.
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Appointment Time
                </label>

                <input
                  type="time"
                  name="appointmentTime"
                  className="form-control"
                  value={form.appointmentTime}
                  onChange={handleChange}
                  disabled={!selectedDoctor}
                  required
                />
              </div>
            </div>

            {/* Reason */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Reason for Visit
              </label>

              <textarea
                name="reason"
                className="form-control"
                rows="3"
                placeholder="Briefly describe your health concern..."
                value={form.reason}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={
                loading ||
                !selectedDoctor ||
                !form.appointmentDate ||
                !isWorkingDay ||
                isLeaveDate
              }
            >
              {loading ? "Booking..." : "Book Appointment"}
            </button>
          </form>
        </div>

        {/* Appointment History */}
        <div className="card border-0 shadow-sm p-4">
          <h4 className="fw-bold mb-3">
            My Appointment History
          </h4>

          {appointments.length === 0 ? (
            <p className="text-muted">
              No appointments found.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td>
                        Dr.{" "}
                        {appointment.doctorId?.userId?.name || "Doctor"}
                      </td>

                      <td>
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleDateString()}
                      </td>

                      <td>{appointment.appointmentTime}</td>

                      <td>{appointment.reason}</td>

                      <td>
                        <span className="badge bg-info text-dark">
                          {appointment.status}
                        </span>
                      </td>

                      <td>
                        {["pending", "approved"].includes(
                          appointment.status
                        ) && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() =>
                              handleCancel(appointment._id)
                            }
                          >
                            Cancel
                          </button>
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
    </div>
  );
}

export default Appointments;
