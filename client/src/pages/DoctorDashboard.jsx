
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function DoctorDashboard() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [leaveDate, setLeaveDate] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [leaveLoading, setLeaveLoading] = useState(false);

  const today = new Date().toLocaleDateString("en-CA");

  const fetchAppointments = async () => {
    try {
      setError("");
      const response = await api.get("/appointments/doctor");
      const data = response.data;

      setAppointments(
        Array.isArray(data) ? data : data.appointments || []
      );
    } catch (err) {
      setError("Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctorAvailability = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (!user?.email) {
        setError("Unable to identify your doctor account.");
        return;
      }

      const response = await api.get("/doctors");

      const doctor = response.data.find(
        (item) => item.userId?.email === user.email
      );

      if (doctor) {
        setUnavailableDates(doctor.unavailableDates || []);
      } else {
        setError("Doctor profile not found.");
      }
    } catch (err) {
      setError("Unable to load your leave dates.");
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctorAvailability();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/appointments/${id}/status`, { status });

      setSuccess(`Appointment ${status} successfully.`);
      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update appointment."
      );
    }
  };

  const handleLeave = async (action, date) => {
    try {
      setError("");
      setSuccess("");
      setLeaveLoading(true);

      const response = await api.patch("/doctors/availability/leave", {
        date,
        action,
      });

      setUnavailableDates(response.data.unavailableDates || []);

      setSuccess(
        action === "add"
          ? "Leave date added successfully."
          : "Leave date removed successfully."
      );

      if (action === "add") {
        setLeaveDate("");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update leave date."
      );
    } finally {
      setLeaveLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const pending = appointments.filter(
    (item) => item.status === "pending"
  ).length;

  const approved = appointments.filter(
    (item) => item.status === "approved"
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "completed"
  ).length;

  const getStatusClass = (status) => {
    const styles = {
      pending: "bg-warning text-dark",
      approved: "bg-success",
      rejected: "bg-danger",
      completed: "bg-primary",
      cancelled: "bg-secondary",
    };

    return styles[status] || "bg-secondary";
  };

  return (
    <div className="min-vh-100" style={{ background: "#f4f7fb" }}>
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-4 py-3 shadow-sm">
        <span className="navbar-brand fw-bold">
          CareConnect | Doctor Portal
        </span>

        <div className="ms-auto d-flex gap-2">
          <button
            className="btn btn-light btn-sm"
            onClick={() => {
              fetchAppointments();
              fetchDoctorAvailability();
            }}
          >
            Refresh
          </button>

          <button
            className="btn btn-outline-light btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container py-5">
        {/* Welcome */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-2">Welcome, Doctor!</h2>
            <p className="text-muted mb-0">
              Manage your appointments and patient consultations.
            </p>
          </div>

          <button
            className="btn btn-primary px-4 py-2 mt-3 mt-md-0"
            onClick={() => navigate("/consultation")}
          >
            + Add Consultation
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {success && (
          <div className="alert alert-success">{success}</div>
        )}

        {/* Statistics */}
        <div className="row g-4 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Total Appointments</p>
              <h2 className="fw-bold text-primary">
                {appointments.length}
              </h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Pending Requests</p>
              <h2 className="fw-bold text-warning">{pending}</h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Approved Appointments</p>
              <h2 className="fw-bold text-success">{approved}</h2>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Completed Appointments</p>
              <h2 className="fw-bold text-primary">{completed}</h2>
            </div>
          </div>
        </div>

        {/* Doctor Leave Management */}
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h4 className="fw-bold mb-2">Manage My Availability</h4>

          <p className="text-muted">
            Mark dates when you are unavailable due to leave,
            travel, or emergencies.
          </p>

          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label className="form-label fw-semibold">
                Select Leave Date
              </label>

              <input
                type="date"
                className="form-control"
                min={today}
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <button
                className="btn btn-primary w-100"
                disabled={!leaveDate || leaveLoading}
                onClick={() => handleLeave("add", leaveDate)}
              >
                {leaveLoading ? "Please wait..." : "Mark as Leave"}
              </button>
            </div>
          </div>

          <hr />

          <h6 className="fw-bold mb-3">My Unavailable Dates</h6>

          {unavailableDates.length === 0 ? (
            <p className="text-muted mb-0">
              You have not marked any leave dates.
            </p>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {[...unavailableDates]
                .sort()
                .map((date) => (
                  <div
                    key={date}
                    className="border rounded p-2 d-flex align-items-center gap-3 bg-light"
                  >
                    <span className="fw-semibold">
                      {new Date(
                        `${date}T00:00:00`
                      ).toLocaleDateString()}
                    </span>

                    <button
                      className="btn btn-sm btn-outline-danger"
                      disabled={leaveLoading}
                      onClick={() => handleLeave("remove", date)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Appointments */}
        <div className="card border-0 shadow-sm p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0">My Appointments</h4>

            <span className="badge bg-primary">
              {appointments.length} Total
            </span>
          </div>

          {loading ? (
            <p className="text-muted">Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <div className="text-center py-5">
              <h5>No appointments yet</h5>
              <p className="text-muted">
                Patient bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment._id}>
                      <td className="fw-semibold">
                        {appointment.patientId?.userId?.name || "Patient"}
                      </td>

                      <td>
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleDateString()}
                      </td>

                      <td>{appointment.appointmentTime}</td>

                      <td>{appointment.reason}</td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </td>

                      <td>
                        {appointment.status === "pending" && (
                          <>
                            <button
                              className="btn btn-sm btn-success me-2 mb-1"
                              onClick={() =>
                                updateStatus(
                                  appointment._id,
                                  "approved"
                                )
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="btn btn-sm btn-danger mb-1"
                              onClick={() =>
                                updateStatus(
                                  appointment._id,
                                  "rejected"
                                )
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {appointment.status === "approved" && (
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() =>
                              navigate("/consultation", {
                                state: {
                                  appointmentId: appointment._id,
                                },
                              })
                            }
                          >
                            Add Notes
                          </button>
                        )}

                        {["rejected", "completed", "cancelled"].includes(
                          appointment.status
                        ) && (
                          <span className="text-muted">No action</span>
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

export default DoctorDashboard;
