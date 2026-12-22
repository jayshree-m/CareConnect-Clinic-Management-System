
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/admin/all");
        setAppointments(response.data.appointments || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load appointments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusClass = (status) => {
    const classes = {
      pending: "bg-warning text-dark",
      approved: "bg-primary",
      completed: "bg-success",
      rejected: "bg-danger",
      cancelled: "bg-secondary",
    };

    return classes[status] || "bg-info";
  };

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Appointment Management</h2>
          <p className="text-muted">
            View and monitor all clinic appointments.
          </p>
        </div>

        <Link to="/admin/dashboard" className="btn btn-outline-primary">
          Back to Dashboard
        </Link>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">
            All Appointments ({appointments.length})
          </h5>

          {loading ? (
            <p>Loading appointments...</p>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : appointments.length === 0 ? (
            <p className="text-muted">No appointments found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item) => (
                    <tr key={item._id}>
                      <td>
                        {item.patientId?.userId?.name || "Patient"}
                      </td>

                      <td>
                        {item.doctorId?.userId?.name || "Doctor"}
                      </td>

                      <td>
                        {item.appointmentDate
                          ? new Date(item.appointmentDate).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>{item.appointmentTime || "N/A"}</td>

                      <td>{item.reason || "N/A"}</td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(item.status)}`}
                        >
                          {item.status}
                        </span>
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

export default AdminAppointments;
