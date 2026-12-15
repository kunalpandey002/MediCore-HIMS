
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Pencil } from "lucide-react";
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

export default function EditPatient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get(`/patients/${id}`);
        const patient = response.data.patient;

        setForm({
          firstName: patient.firstName || "",
          lastName: patient.lastName || "",
          dateOfBirth: patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().split("T")[0] : "",
          gender: patient.gender || "",
          bloodGroup: patient.bloodGroup || "",
          phone: patient.phone || "",
          email: patient.email || "",
          address: patient.address || "",
          emergencyContact: {
            name: patient.emergencyContact?.name || "",
            relationship: patient.emergencyContact?.relationship || "",
            phone: patient.emergencyContact?.phone || ""
          },
          medicalHistory: patient.medicalHistory || "",
          allergies: patient.allergies || ""
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load patient.");
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id]);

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
      setSaving(true);
      await api.put(`/patients/${id}`, form);
      navigate(`/patients/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update patient.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="app-loading">Loading patient information...</div>;
  }

  if (error && !form.firstName) {
    return (
      <div className="patients-page">
        <div className="patient-error">{error}</div>
        <Link to="/patients" className="secondary-btn">Back to Patients</Link>
      </div>
    );
  }

  return (
    <div className="patients-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PATIENT MANAGEMENT / UPDATE</span>
          <h1>Edit Patient</h1>
          <p>Update the patient's registered information.</p>
        </div>

        <Link to={`/patients/${id}`} className="secondary-btn">
          <ArrowLeft size={17} /> Back to Profile
        </Link>
      </div>

      <form className="patient-form-panel" onSubmit={handleSubmit}>
        <div className="form-panel-heading">
          <div className="form-heading-icon"><Pencil size={21} /></div>
          <div>
            <h2>Update Patient Information</h2>
            <p>Modify the fields you want to update.</p>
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
              <textarea name="medicalHistory" value={form.medicalHistory} onChange={updateField} rows="3" />
            </label>
            <label className="full-width">
              Allergies
              <textarea name="allergies" value={form.allergies} onChange={updateField} rows="2" />
            </label>
          </div>
        </div>

        <div className="form-submit-row">
          <Link to="/patients" className="secondary-btn">Cancel</Link>
          <button type="submit" className="primary-btn" disabled={saving}>
            <Save size={17} />
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
