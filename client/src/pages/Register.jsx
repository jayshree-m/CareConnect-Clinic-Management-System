
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", form);
      navigate("/", {
        state: { message: "Registration successful! Please log in." },
      });
    } catch (err) {
      if (!err.response) {
        setError("Cannot connect to server. Please make sure the backend is running.");
      } else {
        setError(err.response?.data?.message || "Registration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 p-3 p-md-4"
      style={{ background: "#f1f6fc" }}>

      <div className="row min-vh-100 bg-white rounded-4 shadow-lg overflow-hidden">

        {/* Left branding section */}
        <div className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 text-white"
          style={{
            background: "linear-gradient(145deg, #0755a5, #168bd1)",
          }}>

          <div>
            <h3 className="fw-bold">✚ CareConnect</h3>
            <p className="text-white-50">Clinic Management System</p>
          </div>

          <div>
            <div className="display-2 mb-4">🏥</div>
            <h1 className="fw-bold display-5">
              Your Health Journey Starts Here.
            </h1>
            <p className="mt-3 text-white-50">
              Create your account to connect with doctors, book appointments
              and manage your healthcare in one place.
            </p>

            <div className="mt-4">
              <p>✓ Easy online appointment booking</p>
              <p>✓ Access to qualified doctors</p>
              <p>✓ Secure patient information</p>
            </div>
          </div>

          <small className="text-white-50">
            Your health, our priority.
          </small>
        </div>

        {/* Registration form */}
        <div className="col-lg-7 d-flex align-items-center justify-content-center p-3 p-md-5">

          <div style={{ width: "100%", maxWidth: "600px" }}>

            <div className="mb-4">
              <div className="text-primary fw-bold mb-2">
                CARECONNECT / PATIENT PORTAL
              </div>
              <h2 className="fw-bold">Create Your Account</h2>
              <p className="text-muted">
                Enter your details to register as a patient.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleRegister}>

              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name</label>
                <input
                  name="name"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input
                    name="email"
                    type="email"
                    className="form-control"
                    placeholder="example@email.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold">Phone Number</label>
                  <input
                    name="phone"
                    type="tel"
                    className="form-control"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <div className="input-group">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Minimum 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength="8"
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold">Date of Birth</label>
                  <input
                    name="dateOfBirth"
                    type="date"
                    className="form-control"
                    max={new Date().toISOString().split("T")[0]}
                    value={form.dateOfBirth}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label fw-semibold">Gender</label>
                  <select
                    name="gender"
                    className="form-select"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Address</label>
                <textarea
                  name="address"
                  className="form-control"
                  rows="3"
                  placeholder="Enter your complete address"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Patient Account"}
              </button>

            </form>

            <div className="text-center mt-4">
              <span className="text-muted">Already have an account? </span>
              <Link to="/" className="fw-bold text-primary">
                Sign In
              </Link>
            </div>

            <p className="text-center text-muted small mt-4">
              © 2026 CareConnect Clinic Management System
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
