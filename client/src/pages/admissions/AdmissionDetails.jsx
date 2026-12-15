
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/admissions.css";

function AdmissionDetails() {
  const { id } = useParams();
  const [admission, setAdmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAdmission = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/admissions/${id}`);
        setAdmission(response.data.admission);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load admission details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAdmission();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <div className="admissions-page">Loading admission details...</div>;
  }

  if (error || !admission) {
    return (
      <div className="admissions-page">
        <p className="admission-error">{error || "Admission not found."}</p>
        <Link to="/admissions" className="admission-back-link">
          Back to Admissions
        </Link>
      </div>
    );
  }

  const patient = admission.patient || {};
  const doctor = admission.doctor || {};
  const ward = admission.ward || {};
  const bed = admission.bed || {};

  return (
    <div className="admissions-page admission-details-page">
      <div className="admissions-heading">
        <div>
          <p className="admissions-eyebrow">INPATIENT MANAGEMENT</p>
          <h1>Admission Details</h1>
          <p>Admission ID: {admission.admissionId}</p>
        </div>

        <Link to="/admissions" className="admission-back-link">
          ← Back to Admissions
        </Link>
      </div>

      <div className="admission-detail-status">
        <span className={`status-badge status-${(admission.status || "").toLowerCase()}`}>
          {admission.status}
        </span>
        <span>Admission Date: {formatDate(admission.admissionDate)}</span>
      </div>

      <div className="admission-detail-grid">
        <section className="admission-detail-card">
          <h2>Patient Information</h2>
          <div className="admission-detail-row">
            <span>Patient Name</span>
            <strong>{patient.firstName} {patient.lastName}</strong>
          </div>
          <div className="admission-detail-row">
            <span>UHID</span>
            <strong>{patient.uhid || "—"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Gender</span>
            <strong>{patient.gender || "—"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Phone</span>
            <strong>{patient.phone || "—"}</strong>
          </div>
        </section>

        <section className="admission-detail-card">
          <h2>Doctor Information</h2>
          <div className="admission-detail-row">
            <span>Doctor</span>
            <strong>Dr. {doctor.firstName} {doctor.lastName}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Doctor ID</span>
            <strong>{doctor.doctorId || "—"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Specialization</span>
            <strong>{doctor.specialization || "—"}</strong>
          </div>
        </section>

        <section className="admission-detail-card">
          <h2>Ward & Bed Information</h2>
          <div className="admission-detail-row">
            <span>Ward</span>
            <strong>{ward.name || "Not Assigned"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Floor</span>
            <strong>{ward.floor || "—"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Bed Number</span>
            <strong>{bed.bedNumber || "Not Assigned"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Bed Status</span>
            <strong>{bed.status || "—"}</strong>
          </div>
        </section>

        <section className="admission-detail-card">
          <h2>Admission Information</h2>
          <div className="admission-detail-row">
            <span>Admission Type</span>
            <strong>{admission.admissionType || "—"}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Admission Date</span>
            <strong>{formatDate(admission.admissionDate)}</strong>
          </div>
          <div className="admission-detail-row">
            <span>Status</span>
            <strong>{admission.status || "—"}</strong>
          </div>
        </section>
      </div>

      <section className="admission-detail-card admission-reason-card">
        <h2>Admission Reason</h2>
        <p>{admission.reason || "No reason provided."}</p>

        <h2>Additional Notes</h2>
        <p>{admission.notes || "No additional notes."}</p>
      </section>
    </div>
  );
}

export default AdmissionDetails;
