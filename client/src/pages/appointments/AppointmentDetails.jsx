
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/appointments.css";

function AppointmentDetails() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/appointments/${id}`);
        const data = response.data;

        setAppointment(
          data.appointment || data.data || data
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load appointment details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return <div className="appointment-message">Loading appointment details...</div>;
  }

  if (error || !appointment) {
    return (
      <div className="appointment-message appointment-error">
        {error || "Appointment not found."}
        <div>
          <Link to="/appointments" className="appointment-back-btn">
            Back to Appointments
          </Link>
        </div>
      </div>
    );
  }

  const patient = appointment.patient || {};
  const doctor = appointment.doctor || {};

  return (
    <div className="appointment-page">
      <div className="appointment-details-header">
        <div>
          <span className="appointment-eyebrow">PATIENT CARE</span>
          <h1>Appointment Details</h1>
          <p>View complete appointment information.</p>
        </div>

        <div className="appointment-details-actions">
          <Link to="/appointments" className="appointment-back-btn">
            Back
          </Link>

          <Link
            to={`/appointments/edit/${appointment._id}`}
            className="appointment-primary-btn"
          >
            Edit Appointment
          </Link>
        </div>
      </div>

      <div className="appointment-details-card">
        <div className="appointment-details-card-header">
          <div>
            <span>APPOINTMENT ID</span>
            <h2>{appointment.appointmentId || "—"}</h2>
          </div>

          <span className={`appointment-status ${String(appointment.status || "Scheduled").toLowerCase()}`}>
            {appointment.status || "Scheduled"}
          </span>
        </div>

        <div className="appointment-details-grid">
          <div className="appointment-detail-item">
            <span>Patient Name</span>
            <strong>
              {patient.firstName || ""} {patient.lastName || ""}
            </strong>
          </div>

          <div className="appointment-detail-item">
            <span>UHID</span>
            <strong>{patient.uhid || "—"}</strong>
          </div>

          <div className="appointment-detail-item">
            <span>Doctor</span>
            <strong>
              Dr. {doctor.firstName || ""} {doctor.lastName || ""}
            </strong>
          </div>

          <div className="appointment-detail-item">
            <span>Specialization</span>
            <strong>{doctor.specialization || "—"}</strong>
          </div>

          <div className="appointment-detail-item">
            <span>Appointment Date</span>
            <strong>{formatDate(appointment.appointmentDate)}</strong>
          </div>

          <div className="appointment-detail-item">
            <span>Appointment Time</span>
            <strong>{appointment.appointmentTime || "—"}</strong>
          </div>

          <div className="appointment-detail-item">
            <span>Appointment Type</span>
            <strong>{appointment.appointmentType || "—"}</strong>
          </div>

          <div className="appointment-detail-item">
            <span>Patient Phone</span>
            <strong>{patient.phone || "—"}</strong>
          </div>

          <div className="appointment-detail-item appointment-detail-full">
            <span>Reason for Visit</span>
            <strong>{appointment.reason || "—"}</strong>
          </div>

          <div className="appointment-detail-item appointment-detail-full">
            <span>Additional Notes</span>
            <strong>{appointment.notes || "No additional notes."}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetails;
