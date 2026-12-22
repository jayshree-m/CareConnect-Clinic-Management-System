import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await api.get("/doctors");

        const data = response.data;
        setDoctors(Array.isArray(data) ? data : data.doctors || []);
      } catch (err) {
        setError("Unable to load doctors. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Available Doctors</h2>
        <Link to="/patient/dashboard" className="btn btn-outline-primary">
          Back to Dashboard
        </Link>
      </div>

      {loading && <p>Loading doctors...</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && doctors.length === 0 && (
        <div className="alert alert-info">
          No doctors are currently available.
        </div>
      )}

      <div className="row g-4">
        {doctors.map((doctor) => (
          <div className="col-md-6 col-lg-4" key={doctor._id}>
            <div className="card shadow-sm h-100 p-3">
              <h5>Dr. {doctor.userId?.name || "Doctor"}</h5>
              <p className="mb-1">
                <strong>Specialization:</strong> {doctor.specialization}
              </p>
              <p className="mb-1">
                <strong>Department:</strong> {doctor.department}
              </p>
              <p className="mb-1">
                <strong>Experience:</strong> {doctor.experience} years
              </p>
              <p className="mb-1">
                <strong>Consultation Fee:</strong> ₹{doctor.consultationFee}
              </p>
              <p className="mb-3">
                <strong>Available Days:</strong>{" "}
                {doctor.availableDays?.join(", ")}
              </p>

              <Link to="/appointments" className="btn btn-primary mt-auto">
                Book Appointment
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Doctors;