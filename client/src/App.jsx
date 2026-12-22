import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDashboard from "./pages/PatientDashboard";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import ProtectedRoute from "./components/ProtectedRoute";
import Consultation from "./pages/Consultation";
import AdminDoctors from "./pages/AdminDoctors";
import PatientConsultations from "./pages/PatientConsultations";
import AdminPatients from "./pages/AdminPatients";
import AdminAppointments from "./pages/AdminAppointments";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/doctor/dashboard" element={
          <ProtectedRoute allowedRoles={["doctor"]}>
            <DoctorDashboard />
          </ProtectedRoute>
        } />

        <Route path="/patient/dashboard" element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <PatientDashboard />
          </ProtectedRoute>
        } />

        <Route path="/doctors" element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <Doctors />
          </ProtectedRoute>
        } />

        <Route path="/appointments" element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <Appointments />
          </ProtectedRoute>
        } />

        <Route
  path="/consultation"
  element={
    <ProtectedRoute allowedRoles={["doctor"]}>
      <Consultation />
    </ProtectedRoute>
  }
/>
        <Route path="/admin/doctors" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDoctors />
          </ProtectedRoute>
        } />

        <Route
  path="/patient/consultations"
  element={
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientConsultations />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/patients"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminPatients />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/appointments"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminAppointments />
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;