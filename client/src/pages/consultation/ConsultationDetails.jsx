
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/consultations.css";

function ConsultationDetails() {
  const { id } = useParams();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/consultations/${id}`);
        const record =
          response.data?.data ||
          response.data?.consultation ||
          response.data;

        setConsultation(record);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load consultation details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchConsultation();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="consultation-page">
        <p className="consultation-loading">Loading consultation...</p>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div className="consultation-page">
        <p className="consultation-error">
          {error || "Consultation not found."}
        </p>
        <Link to="/consultations" className="consultation-secondary-btn">
          ← Back to Consultations
        </Link>
      </div>
    );
  }

  const patient = consultation.patient || {};
  const doctor = consultation.doctor || {};
  const appointment = consultation.appointment || {};

  return (
    <div className="consultation-page">
      <div className="consultation-page-header">
        <div>
          <p className="consultation-eyebrow">PATIENT CARE</p>
          <h1>Consultation Details</h1>
          <p>Complete patient consultation record.</p>
        </div>

        <Link
          to="/consultations"
          className="consultation-secondary-btn"
        >
          ← Back to Consultations
        </Link>
      </div>

      <div className="consultation-info-card">
        <div className="consultation-detail-heading">
          <div>
            <span>Consultation ID</span>
            <h2>{consultation.consultationId}</h2>
          </div>

          <span className="consultation-status">
            {consultation.status || "Completed"}
          </span>
        </div>

        <div className="consultation-info-grid">
          <div>
            <span>Patient Name</span>
            <strong>
              {patient.firstName || ""} {patient.lastName || ""}
            </strong>
          </div>

          <div>
            <span>UHID</span>
            <strong>{patient.uhid || "Not available"}</strong>
          </div>

          <div>
            <span>Doctor</span>
            <strong>
              Dr. {doctor.firstName || ""} {doctor.lastName || ""}
            </strong>
          </div>

          <div>
            <span>Specialization</span>
            <strong>{doctor.specialization || "Not available"}</strong>
          </div>

          <div>
            <span>Appointment ID</span>
            <strong>{appointment.appointmentId || "Not available"}</strong>
          </div>

          <div>
            <span>Consultation Date</span>
            <strong>{formatDate(consultation.createdAt)}</strong>
          </div>

          <div>
            <span>Appointment Date</span>
            <strong>{formatDate(appointment.appointmentDate)}</strong>
          </div>

          <div>
            <span>Appointment Time</span>
            <strong>{appointment.appointmentTime || "Not available"}</strong>
          </div>
        </div>
      </div>

      <div className="consultation-info-card">
        <h2>Clinical Information</h2>

        <div className="consultation-info-block">
          <span>Symptoms</span>
          <p>{consultation.symptoms || "Not recorded"}</p>
        </div>

        <div className="consultation-info-block">
          <span>Diagnosis</span>
          <p>{consultation.diagnosis || "Not recorded"}</p>
        </div>

        <div className="consultation-info-block">
          <span>Examination Notes</span>
          <p>{consultation.examinationNotes || "Not recorded"}</p>
        </div>

        <div className="consultation-info-block">
          <span>Treatment Plan</span>
          <p>{consultation.treatmentPlan || "Not recorded"}</p>
        </div>

        <div className="consultation-info-block">
          <span>Follow-up Date</span>
          <p>{formatDate(consultation.followUpDate)}</p>
        </div>
      </div>
    </div>
  );
}

export default ConsultationDetails;
