
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/discharge.css";

function AddDischarge() {
  const navigate = useNavigate();

  const [admissions, setAdmissions] = useState([]);
  const [form, setForm] = useState({
    admission: "",
    dischargeDate: new Date().toLocaleDateString("en-CA"),
    diagnosis: "",
    treatmentSummary: "",
    medications: "",
    conditionAtDischarge: "",
    followUpInstructions: "",
    notes: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAdmissions = async () => {
      try {
        const response = await api.get("/admissions", {
          params: { status: "Admitted", limit: 100 }
        });

        const records = response.data.admissions || [];
        setAdmissions(records);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load active admissions."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAdmissions();
  }, []);

  const selectedAdmission = admissions.find(
    (item) => item._id === form.admission
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.admission ||
      !form.dischargeDate ||
      !form.diagnosis.trim() ||
      !form.treatmentSummary.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (new Date(form.dischargeDate) > new Date()) {
      setError("Discharge date cannot be in the future.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/discharges", {
        ...form,
        admission: form.admission
      });

      navigate("/discharge");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create discharge record."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="discharge-page">Loading discharge form...</div>;
  }

  return (
    <div className="discharge-page discharge-form-page">
      <div className="discharge-header">
        <div>
          <span className="discharge-eyebrow">PATIENT CARE</span>
          <h1>New Patient Discharge</h1>
          <p>Prepare the discharge summary and release the allocated bed.</p>
        </div>

        <Link to="/discharge" className="discharge-back-btn">
          ← Back to Discharges
        </Link>
      </div>

      <form className="discharge-form-card" onSubmit={handleSubmit}>
        <div className="discharge-section-title">
          <h2>Admission Information</h2>
          <p>Select the active admission for discharge.</p>
        </div>

        <div className="discharge-form-grid">
          <div className="discharge-field full-width">
            <label>Active Admission *</label>
            <select
              name="admission"
              value={form.admission}
              onChange={handleChange}
              required
            >
              <option value="">Select an admission</option>
              {admissions.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.admissionId} — {item.patient?.firstName}{" "}
                  {item.patient?.lastName}
                </option>
              ))}
            </select>

            {admissions.length === 0 && (
              <small>No currently admitted patients available.</small>
            )}
          </div>

          {selectedAdmission && (
            <div className="discharge-admission-info full-width">
              <div>
                <span>Patient</span>
                <strong>
                  {selectedAdmission.patient?.firstName}{" "}
                  {selectedAdmission.patient?.lastName}
                </strong>
              </div>

              <div>
                <span>UHID</span>
                <strong>{selectedAdmission.patient?.uhid || "N/A"}</strong>
              </div>

              <div>
                <span>Doctor</span>
                <strong>
                  {selectedAdmission.doctor?.firstName}{" "}
                  {selectedAdmission.doctor?.lastName}
                </strong>
              </div>

              <div>
                <span>Ward / Bed</span>
                <strong>
                  {selectedAdmission.ward?.name || "N/A"} /{" "}
                  {selectedAdmission.bed?.bedNumber || "N/A"}
                </strong>
              </div>
            </div>
          )}

          <div className="discharge-field">
            <label>Discharge Date *</label>
            <input
              type="date"
              name="dischargeDate"
              value={form.dischargeDate}
              max={new Date().toLocaleDateString("en-CA")}
              onChange={handleChange}
              required
            />
          </div>

          <div className="discharge-field">
            <label>Diagnosis *</label>
            <input
              type="text"
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              placeholder="Enter final diagnosis"
              required
            />
          </div>

          <div className="discharge-field full-width">
            <label>Treatment Summary *</label>
            <textarea
              name="treatmentSummary"
              value={form.treatmentSummary}
              onChange={handleChange}
              placeholder="Enter treatment and care summary..."
              rows="4"
              required
            />
          </div>

          <div className="discharge-field full-width">
            <label>Medications</label>
            <textarea
              name="medications"
              value={form.medications}
              onChange={handleChange}
              placeholder="Enter prescribed medications..."
              rows="3"
            />
          </div>

          <div className="discharge-field full-width">
            <label>Condition at Discharge</label>
            <textarea
              name="conditionAtDischarge"
              value={form.conditionAtDischarge}
              onChange={handleChange}
              placeholder="Enter patient's condition at discharge..."
              rows="3"
            />
          </div>

          <div className="discharge-field full-width">
            <label>Follow-up Instructions</label>
            <textarea
              name="followUpInstructions"
              value={form.followUpInstructions}
              onChange={handleChange}
              placeholder="Enter follow-up instructions..."
              rows="3"
            />
          </div>

          <div className="discharge-field full-width">
            <label>Additional Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Additional discharge notes..."
              rows="3"
            />
          </div>
        </div>

        {error && <div className="discharge-error">{error}</div>}

        <div className="discharge-form-actions">
          <Link to="/discharge" className="discharge-cancel-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="discharge-submit-btn"
            disabled={saving || admissions.length === 0}
          >
            {saving ? "Processing..." : "Complete Discharge"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddDischarge;
