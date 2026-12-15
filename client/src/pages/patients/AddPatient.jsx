
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, UserPlus } from "lucide-react";
import api from "../../services/api";
import "../../styles/patients.css";

const initialForm = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  bloodGroup: "",
  phone: "",
  email: "",
  address: "",
  emergencyContact: {
    name: "",
    relationship: "",
    phone: ""
  },
  medicalHistory: "",
  allergies: ""
};

export default function AddPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updateEmergency = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      emergencyContact: {
        ...current.emergencyContact,
        [name]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (
      form.emergencyContact.phone &&
      !/^[0-9]{10}$/.test(form.emergencyContact.phone)
    ) {
      setError("Emergency contact must be a valid 10-digit phone number.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        bloodGroup: form.bloodGroup || undefined
      };

      const response = await api.post("/patients", payload);

      navigate("/patients", {
        state: {
          message: `Patient registered successfully. UHID: ${response.data.patient.uhid}`
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || "Patient registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patients-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PATIENT MANAGEMENT</span>
          <h1>Register Patient</h1>
          <p>Create a new patient record in MediCore.</p>
        </div>

        <Link to="/patients" className="secondary-btn">
          <ArrowLeft size={17} /> Back to Patients
        </Link>
      </div>

      <form className="patient-form-panel" onSubmit={handleSubmit}>
        <div className="form-panel-heading">
          <div className="form-heading-icon"><UserPlus size={22} /></div>
          <div>
            <h2>Patient Information</h2>
            <p>Enter the patient's basic and medical details.</p>
          </div>
        </div>

        {error && <div className="patient-error">{error}</div>}

        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="patient-form-grid">
            <label>
              First Name *
              <input name="firstName" value={form.firstName} onChange={updateField} required maxLength="50" />
            </label>
            <label>
              Last Name *
              <input name="lastName" value={form.lastName} onChange={updateField} required maxLength="50" />
            </label>
            <label>
              Date of Birth *
              <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={updateField} required max={new Date().toISOString().split("T")[0]} />
            </label>
            <label>
              Gender *
              <select name="gender" value={form.gender} onChange={updateField} required>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>
              Blood Group
              <select name="bloodGroup" value={form.bloodGroup} onChange={updateField}>
                <option value="">Select blood group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </label>
            <label>
              Phone Number *
              <input type="tel" name="phone" value={form.phone} onChange={updateField} required maxLength="10" inputMode="numeric" />
            </label>
            <label>
              Email Address
              <input type="email" name="email" value={form.email} onChange={updateField} />
            </label>
            <label className="full-width">
              Address
              <textarea name="address" value={form.address} onChange={updateField} rows="2" />
            </label>
          </div>
        </div>

        <div className="form-section">
          <h3>Emergency Contact</h3>
          <div className="patient-form-grid">
            <label>
              Contact Name
              <input name="name" value={form.emergencyContact.name} onChange={updateEmergency} />
            </label>
            <label>
              Relationship
              <input name="relationship" value={form.emergencyContact.relationship} onChange={updateEmergency} />
            </label>
            <label>
              Contact Phone
              <input type="tel" name="phone" value={form.emergencyContact.phone} onChange={updateEmergency} maxLength="10" inputMode="numeric" />
            </label>
          </div>
        </div>

        <div className="form-section">
          <h3>Medical Information</h3>
          <div className="patient-form-grid">
            <label className="full-width">
              Medical History
              <textarea name="medicalHistory" value={form.medicalHistory} onChange={updateField} rows="3" placeholder="Enter relevant medical history..." />
            </label>
            <label className="full-width">
              Allergies
              <textarea name="allergies" value={form.allergies} onChange={updateField} rows="2" placeholder="Enter known allergies or write None..." />
            </label>
          </div>
        </div>

        <div className="form-submit-row">
          <Link to="/patients" className="secondary-btn">Cancel</Link>
          <button type="submit" className="primary-btn" disabled={loading}>
            <Save size={17} />
            {loading ? "Registering..." : "Register Patient"}
          </button>
        </div>
      </form>
    </div>
  );
}
