
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function PatientConsultations() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const response = await api.get("/consultations/patient");
        const data = response.data;

        setConsultations(
          Array.isArray(data)
            ? data
            : data.consultations || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load consultation history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchConsultations();
  }, []);

  return (
    <div className="min-vh-100" style={{ background: "#f4f7fb" }}>
      <nav className="navbar navbar-dark bg-primary px-4 py-3">
        <span className="navbar-brand fw-bold">
          CareConnect | My Consultations
        </span>

        <Link
          to="/patient/dashboard"
          className="btn btn-light btn-sm"
        >
          Back to Dashboard
        </Link>
      </nav>

      <div className="container py-5">
        <h2 className="fw-bold">My Consultation History</h2>
        <p className="text-muted mb-4">
          View your consultation notes, diagnosis and prescriptions.
        </p>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {loading ? (
          <p>Loading consultations...</p>
        ) : consultations.length === 0 ? (
          <div className="card border-0 shadow-sm p-5 text-center">
            <h5>No consultations available</h5>
            <p className="text-muted mb-0">
              Your doctor’s consultation records will appear here
              after your appointment is completed.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {consultations.map((item) => (
              <div className="col-md-6" key={item._id}>
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h5 className="fw-bold">
                    Consultation Details
                  </h5>

                  <p className="text-muted small">
                    Date:{" "}
                    {item.appointmentId?.appointmentDate
                      ? new Date(
                          item.appointmentId.appointmentDate
                        ).toLocaleDateString()
                      : "Not available"}
                  </p>

                  <hr />

                  <h6 className="fw-bold">Diagnosis</h6>
                  <p>{item.diagnosis || "Not provided"}</p>

                  <h6 className="fw-bold">Doctor's Notes</h6>
                  <p>{item.notes || "Not provided"}</p>

                  <h6 className="fw-bold">Prescription</h6>
                  <p>{item.prescription || "Not provided"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientConsultations;
