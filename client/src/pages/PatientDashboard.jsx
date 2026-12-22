
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function PatientDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [appointments, setAppointments] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const [appointmentResponse, consultationResponse] =
          await Promise.all([
            api.get("/appointments/patient"),
            api.get("/consultations/patient"),
          ]);

        const appointmentData = appointmentResponse.data;
        const consultationData = consultationResponse.data;

        setAppointments(
          Array.isArray(appointmentData)
            ? appointmentData
            : appointmentData.appointments || []
        );

        setConsultations(
          Array.isArray(consultationData)
            ? consultationData
            : consultationData.consultations || []
        );
      } catch (err) {
        setError("Unable to load your dashboard information.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const upcoming = appointments.filter(
    (item) =>
      ["pending", "approved"].includes(item.status) &&
      new Date(item.appointmentDate) >= new Date().setHours(0, 0, 0, 0)
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "completed"
  ).length;

  const pending = appointments.filter(
    (item) => item.status === "pending"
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
          CareConnect | Patient Portal
        </span>

        <div className="ms-auto">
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
        <div className="mb-4">
          <h2 className="fw-bold">
            Welcome, {user?.name || "Patient"}!
          </h2>
          <p className="text-muted">
            Your personal healthcare dashboard.
            Manage appointments and view your consultations.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {/* Statistics */}
        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Total Appointments</p>
              <h2 className="fw-bold text-primary">
                {loading ? "..." : appointments.length}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Upcoming Appointments</p>
              <h2 className="fw-bold text-success">
                {loading ? "..." : upcoming}
              </h2>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <p className="text-muted mb-2">Pending Requests</p>
              <h2 className="fw-bold text-warning">
                {loading ? "..." : pending}
              </h2>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <h4 className="fw-bold mb-3">Quick Actions</h4>

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5 className="fw-bold">Find a Doctor</h5>
              <p className="text-muted">
                Explore available doctors and their specializations.
              </p>
              <Link to="/doctors" className="btn btn-primary mt-auto">
                View Doctors
              </Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5 className="fw-bold">Book Appointment</h5>
              <p className="text-muted">
                Schedule a visit with your preferred doctor.
              </p>
              <Link
                to="/appointments"
                className="btn btn-success mt-auto"
              >
                Book Now
              </Link>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5 className="fw-bold">My Consultations</h5>
              <p className="text-muted">
                Review your completed consultations and prescriptions.
              </p>
              <button
                className="btn btn-outline-primary mt-auto"
                onClick={() => navigate("/patient/consultations")}
              >
                View Consultations
              </button>
            </div>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="card border-0 shadow-sm p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-bold mb-0">Recent Appointments</h4>

            <Link to="/appointments" className="text-primary fw-semibold">
              View All
            </Link>
          </div>

          {loading ? (
            <p>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p className="text-muted">
              You haven't booked any appointments yet.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.slice(0, 5).map((appointment) => (
                    <tr key={appointment._id}>
                      <td className="fw-semibold">
                        {appointment.doctorId?.userId?.name || "Doctor"}
                      </td>

                      <td>
                        {new Date(
                          appointment.appointmentDate
                        ).toLocaleDateString()}
                      </td>

                      <td>{appointment.appointmentTime}</td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-3 text-muted small">
            Completed consultations: {loading ? "..." : consultations.length}
            {" | "}
            Completed appointments: {loading ? "..." : completed}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientDashboard;
