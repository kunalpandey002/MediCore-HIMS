
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "../pages/auth/Login";
import DashboardLayout from "../layouts/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";

// Patient Pages
import Patients from "../pages/patients/Patients";
import AddPatient from "../pages/patients/AddPatient";
import PatientDetails from "../pages/patients/PatientDetails";
import EditPatient from "../pages/patients/EditPatient";

// Doctor Pages
import Doctors from "../pages/doctors/Doctors";
import AddDoctor from "../pages/doctors/AddDoctor";
import DoctorDetails from "../pages/doctors/DoctorDetails";
import EditDoctor from "../pages/doctors/EditDoctor";

import Appointments from "../pages/appointments/Appointments";
import AddAppointment from "../pages/appointments/AddAppointment";
import AppointmentDetails from "../pages/appointments/AppointmentDetails";
import EditAppointment from "../pages/appointments/EditAppointment";

import Consultation from "../pages/consultation/Consultation";
import AddConsultation from "../pages/consultation/AddConsultation";
import ConsultationDetails from "../pages/consultation/ConsultationDetails";

import Admissions from "../pages/admissions/Admissions";
import AdmissionDetails from "../pages/admissions/AdmissionDetails";
import AddAdmission from "../pages/admissions/AddAdmission";

import Beds from "../pages/admissions/Beds";

import Billing from "../pages/billing/Billing";
import AddBill from "../pages/billing/AddBill";
import Invoice from "../pages/billing/Invoice";

import Payments from "../pages/payments/Payments";
import AddPayment from "../pages/payments/AddPayment";

import Discharge from "../pages/discharge/Discharge";
import AddDischarge from "../pages/discharge/AddDischarge";
import DischargeDetails from "../pages/discharge/DischargeDetails";

import Reports from "../pages/reports/Reports";

import Settings from "../pages/settings/Settings";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="app-loading">Loading MediCore HIMS...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function ModulePlaceholder({ title, description }) {
  return (
    <div className="dashboard-page">
      <div className="welcome-section">
        <div>
          <div className="section-kicker">
            <span className="kicker-dot" />
            MEDICORE / HOSPITAL MODULE
          </div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>

      <div className="dashboard-notice">
        <div className="notice-icon">✦</div>
        <div>
          <strong>{title} module</strong>
          <p>
            This module is part of the MediCore HIMS workflow.
            Its forms, database operations and validations will be
            implemented in the next development stage.
          </p>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  const location = useLocation();

  return (
    <ModulePlaceholder
      title="Page not found"
      description={`The page "${location.pathname}" does not exist.`}
    />
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="app-loading">Loading MediCore HIMS...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Patient Management */}
        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/add" element={<AddPatient />} />
        <Route path="/patients/edit/:id" element={<EditPatient />} />
        <Route path="/patients/:id" element={<PatientDetails />} />

        {/* Doctor Management */}
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/add" element={<AddDoctor />} />
        <Route path="/doctors/edit/:id" element={<EditDoctor />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />

        {/* Other Hospital Modules */}
        {/* Appointment Management */}
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/appointments/add" element={<AddAppointment />} />
        <Route path="/appointments/edit/:id" element={<EditAppointment />} />
        <Route path="/appointments/:id" element={<AppointmentDetails />} />

        <Route path="/consultations" element={<Consultation />} />
        <Route path="/consultations/add" element={<AddConsultation />} />
        <Route path="/consultations/:id" element={<ConsultationDetails />} />

        <Route path="/admissions" element={<Admissions />} />
        <Route path="/admissions/add" element={<AddAdmission />} />
        <Route path="/admissions/:id" element={<AdmissionDetails />} />
        <Route path="/beds" element={<Beds />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/billing/add" element={<AddBill />} />
        <Route path="/billing/:id" element={<Invoice />} />

        <Route path="/payments" element={<Payments />} />
        <Route path="/payments/add" element={<AddPayment />} />
        <Route path="/reports" element={<Reports />} />

        <Route path="/discharge" element={<Discharge />} />
        <Route path="/discharge/add" element={<AddDischarge />} />
        <Route path="/discharge/:id" element={<DischargeDetails />} />
        {/* Discharge - Plural URL Support */}
        <Route path="/discharges" element={<Discharge />} />
        <Route path="/discharges/add" element={<AddDischarge />} />
        <Route path="/discharges/:id" element={<DischargeDetails />} />


        <Route path="/settings" element={<Settings />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
