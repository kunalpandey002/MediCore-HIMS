
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, UserRound, Phone, Mail, MapPin, HeartPulse } from "lucide-react";
import api from "../../services/api";
import "../../styles/patients.css";

export default function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get(`/patients/${id}`);
        setPatient(response.data.patient);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load patient details.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

  if (loading) {
    return <div className="app-loading">Loading patient details...</div>;
  }

  if (error || !patient) {
    return (
      <div className="patients-page">
        <div className="patient-error">{error || "Patient not found."}</div>
        <button className="secondary-btn" onClick={() => navigate("/patients")}>
          <ArrowLeft size={17} /> Back to Patients
        </button>
      </div>
    );
  }

  const fullName = `${patient.firstName} ${patient.lastName}`;

  const Detail = ({ label, value }) => (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );

  return (
    <div className="patients-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PATIENT MANAGEMENT / PROFILE</span>
          <h1>Patient Details</h1>
          <p>Complete patient information and medical profile.</p>
        </div>

        <div className="patient-detail-actions">
          <Link to="/patients" className="secondary-btn">
            <ArrowLeft size={17} /> Back
          </Link>
          <Link to={`/patients/edit/${patient._id}`} className="primary-btn">
            <Pencil size={17} /> Edit Patient
          </Link>
        </div>
      </div>

      <div className="patient-profile-card">
        <div className="patient-profile-avatar">
          {patient.firstName?.[0]?.toUpperCase()}
        </div>
        <div className="patient-profile-info">
          <h2>{fullName}</h2>
          <span className="uhid-cell">{patient.uhid}</span>
          <div className="patient-profile-meta">
            <span>{patient.gender}</span>
            <span>{patient.bloodGroup || "Blood group not provided"}</span>
            <span className={`status-pill ${patient.isActive ? "active" : "inactive"}`}>
              {patient.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>

      <div className="patient-detail-grid">
        <section className="patient-detail-card">
          <h3><UserRound size={18} /> Personal Information</h3>
          <div className="patient-detail-list">
            <Detail label="First Name" value={patient.firstName} />
            <Detail label="Last Name" value={patient.lastName} />
            <Detail label="Date of Birth" value={patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString("en-IN") : ""} />
            <Detail label="Gender" value={patient.gender} />
            <Detail label="Blood Group" value={patient.bloodGroup} />
            <Detail label="UHID" value={patient.uhid} />
          </div>
        </section>

        <section className="patient-detail-card">
          <h3><Phone size={18} /> Contact Information</h3>
          <div className="patient-detail-list">
            <Detail label="Phone Number" value={patient.phone} />
            <Detail label="Email Address" value={patient.email} />
            <Detail label="Address" value={patient.address} />
          </div>
        </section>

        <section className="patient-detail-card">
          <h3><HeartPulse size={18} /> Emergency Contact</h3>
          <div className="patient-detail-list">
            <Detail label="Contact Name" value={patient.emergencyContact?.name} />
            <Detail label="Relationship" value={patient.emergencyContact?.relationship} />
            <Detail label="Contact Phone" value={patient.emergencyContact?.phone} />
          </div>
        </section>

        <section className="patient-detail-card">
          <h3><HeartPulse size={18} /> Medical Information</h3>
          <div className="patient-detail-list">
            <Detail label="Medical History" value={patient.medicalHistory} />
            <Detail label="Allergies" value={patient.allergies} />
          </div>
        </section>
      </div>

      <div className="patient-record-footer">
        <span>Registered: {new Date(patient.createdAt).toLocaleString("en-IN")}</span>
        <span>Last Updated: {new Date(patient.updatedAt).toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}
