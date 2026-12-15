
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/admissions.css";

function AddAdmission() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);

  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    admissionDate: new Date().toISOString().split("T")[0],
    admissionType: "Planned",
    reason: "",
    ward: "",
    bed: "",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [patientRes, doctorRes, wardRes, bedRes] =
          await Promise.all([
            api.get("/patients", { params: { limit: 100 } }),
            api.get("/doctors", { params: { limit: 100 } }),
            api.get("/wards"),
            api.get("/beds", { params: { status: "Available" } }),
          ]);

        setPatients(patientRes.data.patients || []);
        setDoctors(doctorRes.data.doctors || []);
        setWards(wardRes.data.wards || []);
        setBeds(bedRes.data.beds || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load admission form data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "ward" ? { bed: "" } : {}),
    }));
  };

  const availableBeds = beds.filter(
    (bed) => bed.ward?._id === form.ward
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.patient || !form.doctor || !form.admissionDate || !form.reason) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/admissions", {
        ...form,
        ward: form.ward || null,
        bed: form.bed || null,
      });

      navigate("/admissions");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create admission."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admissions-page">Loading admission form...</div>;
  }

  return (
    <div className="admissions-page admission-form-page">
      <div className="admissions-heading">
        <div>
          <p className="admissions-eyebrow">INPATIENT MANAGEMENT</p>
          <h1>New Admission</h1>
          <p>Register a new inpatient admission and allocate a bed.</p>
        </div>

        <Link to="/admissions" className="admission-back-link">
          ← Back to Admissions
        </Link>
      </div>

      {error && <div className="admission-error">{error}</div>}

      <form className="admission-form-card" onSubmit={handleSubmit}>
        <h2>Patient & Doctor</h2>

        <div className="admission-form-grid">
          <div className="admission-form-group">
            <label>Patient *</label>
            <select
              name="patient"
              value={form.patient}
              onChange={handleChange}
              required
            >
              <option value="">Select Patient</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.firstName} {patient.lastName} — {patient.uhid}
                </option>
              ))}
            </select>
          </div>

          <div className="admission-form-group">
            <label>Attending Doctor *</label>
            <select
              name="doctor"
              value={form.doctor}
              onChange={handleChange}
              required
            >
              <option value="">Select Doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  Dr. {doctor.firstName} {doctor.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h2>Admission Information</h2>

        <div className="admission-form-grid">
          <div className="admission-form-group">
            <label>Admission Date *</label>
            <input
              type="date"
              name="admissionDate"
              value={form.admissionDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admission-form-group">
            <label>Admission Type *</label>
            <select
              name="admissionType"
              value={form.admissionType}
              onChange={handleChange}
            >
              <option value="Planned">Planned</option>
              <option value="Emergency">Emergency</option>
              <option value="Transfer">Transfer</option>
            </select>
          </div>

          <div className="admission-form-group full-width">
            <label>Admission Reason *</label>
            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              placeholder="Enter reason for admission"
              rows="3"
              required
            />
          </div>
        </div>

        <h2>Ward & Bed Allocation</h2>

        <div className="admission-form-grid">
          <div className="admission-form-group">
            <label>Ward</label>
            <select
              name="ward"
              value={form.ward}
              onChange={handleChange}
            >
              <option value="">Select Ward</option>
              {wards.map((ward) => (
                <option key={ward._id} value={ward._id}>
                  {ward.name} — {ward.wardType}
                </option>
              ))}
            </select>
          </div>

          <div className="admission-form-group">
            <label>Available Bed</label>
            <select
              name="bed"
              value={form.bed}
              onChange={handleChange}
              disabled={!form.ward}
            >
              <option value="">Select Bed (Optional)</option>
              {availableBeds.map((bed) => (
                <option key={bed._id} value={bed._id}>
                  {bed.bedNumber} — {bed.bedType}
                </option>
              ))}
            </select>
            {form.ward && availableBeds.length === 0 && (
              <small>No available beds in this ward.</small>
            )}
          </div>

          <div className="admission-form-group full-width">
            <label>Additional Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Enter additional notes"
              rows="3"
            />
          </div>
        </div>

        <div className="admission-form-actions">
          <Link to="/admissions" className="admission-cancel-btn">
            Cancel
          </Link>
          <button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Admission"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddAdmission;
