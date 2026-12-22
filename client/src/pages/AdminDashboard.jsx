
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/admin/dashboard");
        setStats(response.data);
      } catch (err) {
        setError("Unable to load admin dashboard.");
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const cards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients,
      icon: "bi-people-fill",
    },
    {
      title: "Total Doctors",
      value: stats?.totalDoctors,
      icon: "bi-person-badge-fill",
    },
    {
      title: "Total Appointments",
      value: stats?.totalAppointments,
      icon: "bi-calendar-check-fill",
    },
    {
      title: "Pending Appointments",
      value: stats?.pendingAppointments,
      icon: "bi-clock-fill",
    },
    {
      title: "Completed Appointments",
      value: stats?.completedAppointments,
      icon: "bi-check-circle-fill",
    },
  ];

  return (
    <div className="container py-4">
      {/* Navigation */}
      <nav className="navbar navbar-dark bg-primary rounded px-3 mb-4">
        <span className="navbar-brand fw-bold">
          <i className="bi bi-hospital me-2"></i>
          CareConnect | Admin Dashboard
        </span>

        <button
          className="btn btn-light btn-sm"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          Logout
        </button>
      </nav>

      {/* Welcome Section */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold">Welcome, Administrator!</h2>
          <p className="text-muted mb-0">
            Overview of clinic activities and management.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-primary px-4 py-2"
            onClick={() => navigate("/admin/doctors")}
          >
            <i className="bi bi-person-badge me-2"></i>
            Manage Doctors
          </button>

          <button
            className="btn btn-outline-primary px-4 py-2"
            onClick={() => navigate("/admin/patients")}
          >
            <i className="bi bi-people me-2"></i>
            Manage Patients
          </button>

          <button
  className="btn btn-outline-primary px-4 py-2"
  onClick={() => navigate("/admin/appointments")}
>
  <i className="bi bi-calendar-check me-2"></i>
  Manage Appointments
</button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Dashboard Statistics */}
      {!stats ? (
        !error && <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="row g-4 mt-2">
            {cards.map((card) => (
              <div className="col-md-4" key={card.title}>
                <div className="card shadow-sm border-0 rounded-4 p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="text-muted">
                        {card.title}
                      </h6>
                      <h2 className="text-primary fw-bold mb-0">
                        {card.value ?? 0}
                      </h2>
                    </div>

                    <i
                      className={`bi ${card.icon} fs-1 text-primary`}
                    ></i>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Appointments */}
          <div className="card shadow-sm border-0 rounded-4 p-4 mt-4">
            <h4 className="fw-bold">
              <i className="bi bi-calendar-week me-2 text-primary"></i>
              Recent Appointments
            </h4>

            {stats.recentAppointments?.length ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mt-3">
                  <thead className="table-light">
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {stats.recentAppointments.map((item) => (
                      <tr key={item._id}>
                        <td>
                          {item.patientId?.userId?.name || "Patient"}
                        </td>

                        <td>
                          {item.doctorId?.userId?.name || "Doctor"}
                        </td>

                        <td>
                          {new Date(
                            item.appointmentDate
                          ).toLocaleDateString()}
                        </td>

                        <td>
                          <span className="badge bg-info text-dark">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted mt-3">
                No recent appointments.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
