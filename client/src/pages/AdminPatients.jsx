
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get("/admin/patients");
        setPatients(response.data.patients || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load patients.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Patient Management</h2>
          <p className="text-muted">View all registered clinic patients.</p>
        </div>

        <Link to="/admin/dashboard" className="btn btn-outline-primary">
          Back to Dashboard
        </Link>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">
            Registered Patients ({patients.length})
          </h5>

          {loading ? (
            <p>Loading patients...</p>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : patients.length === 0 ? (
            <p className="text-muted">No patients registered yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Patient Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                  </tr>
                </thead>

                <tbody>
                  {patients.map((patient, index) => (
                    <tr key={patient._id}>
                      <td>{index + 1}</td>
                      <td className="fw-semibold">
                        {patient.userId?.name || "N/A"}
                      </td>
                      <td>{patient.userId?.email || "N/A"}</td>
                      <td>{patient.phone || "N/A"}</td>
                      <td>{patient.gender || "N/A"}</td>
                      <td>{patient.bloodGroup || "N/A"}</td>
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

export default AdminPatients;
