
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "doctor") {
        navigate("/doctor/dashboard");
      } else {
        navigate("/patient/dashboard");
      }
    } catch (err) {
      if (!err.response) {
        setError("Cannot connect to server. Please make sure the backend is running.");
      } else {
        setError(
          err.response?.data?.message || "Invalid email or password."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container-fluid min-vh-100 p-3 p-md-4"
      style={{ background: "#f1f6fc" }}
    >
      <div className="row min-vh-100 bg-white rounded-4 shadow-lg overflow-hidden">

        {/* Branding section */}
        <div
          className="col-lg-6 d-none d-lg-flex flex-column justify-content-between p-5 text-white"
          style={{
            background: "linear-gradient(145deg, #0755a5, #168bd1)",
          }}
        >
          <div>
            <h3 className="fw-bold">✚ CareConnect</h3>
            <p className="text-white-50">Clinic Management System</p>
          </div>

          <div>
            <div className="display-2 mb-4">🏥</div>
            <h1 className="display-5 fw-bold">
              Healthcare Made Simple.
            </h1>
            <p className="text-white-50 mt-3">
              Manage appointments, connect with doctors and access
              your healthcare services through one secure platform.
            </p>

            <div className="mt-4">
              <p>✓ Simple appointment management</p>
              <p>✓ Easy access to healthcare services</p>
              <p>✓ Secure account access</p>
            </div>
          </div>

          <small className="text-white-50">
            Your health, our priority.
          </small>
        </div>

        {/* Login form */}
        <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
          <div style={{ width: "100%", maxWidth: "440px" }}>

            <div className="mb-4">
              <div className="text-primary fw-bold mb-2">
                CARECONNECT / PORTAL
              </div>
              <h2 className="fw-bold">Welcome Back!</h2>
              <p className="text-muted">
                Sign in to continue to your account.
              </p>
            </div>

            {successMessage && (
              <div className="alert alert-success">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">
                  Password
                </label>

                <div className="input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control form-control-lg"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="text-center mt-4">
              <span className="text-muted">
                Don't have an account?{" "}
              </span>
              <Link
                to="/register"
                className="fw-bold text-primary text-decoration-none"
              >
                Register Now
              </Link>
            </div>

            <p className="text-center text-muted small mt-5">
              © 2026 CareConnect Clinic Management System
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
