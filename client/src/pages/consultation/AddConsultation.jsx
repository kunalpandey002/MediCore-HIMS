
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/consultations.css";

function AddConsultation() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    appointment: "",
    symptoms: "",
    diagnosis: "",
    examinationNotes: "",
    treatmentPlan: "",
    followUpDate: "",
  });

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);

        const response = await api.get("/appointments", {
          params: { limit: 100 },
        });

        const data = response.data?.data || response.data;
        const records = Array.isArray(data)
          ? data
          : data.appointments || data.records || [];

        const eligible = records.filter(
          (item) =>
            item.status !== "Cancelled" &&
            item.status !== "Completed"
        );

        setAppointments(eligible);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load appointments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const handleAppointmentChange = (e) => {
    const appointmentId = e.target.value;

    const selected = appointments.find(
      (item) => item._id === appointmentId
    );

    setSelectedAppointment(selected || null);

    setForm((previous) => ({
      ...previous,
      appointment: appointmentId,
    }));
  };

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.appointment ||
      !form.symptoms.trim() ||
      !form.diagnosis.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/consultations", {
        ...form,
        symptoms: form.symptoms.trim(),
        diagnosis: form.diagnosis.trim(),
        examinationNotes: form.examinationNotes.trim(),
        treatmentPlan: form.treatmentPlan.trim(),
        followUpDate: form.followUpDate || null,
      });

      navigate("/consultations");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create consultation."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="consultation-page">
        <p className="consultation-loading">Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="consultation-page">
      <div className="consultation-page-header">
        <div>
          <p className="consultation-eyebrow">PATIENT CARE</p>
          <h1>New Consultation</h1>
          <p>Create a consultation record for an existing appointment.</p>
        </div>

        <Link
          to="/consultations"
          className="consultation-secondary-btn"
        >
          ← Back
        </Link>
      </div>

      <form className="consultation-form" onSubmit={handleSubmit}>
        {error && (
          <div className="consultation-error">{error}</div>
        )}

        <div className="consultation-form-heading">
          <h2>Consultation Information</h2>
          <p>Choose an appointment and enter the consultation record.</p>
        </div>

        <div className="consultation-form-grid">
          <div className="consultation-form-group full-width">
            <label>Select Appointment *</label>
            <select
              value={form.appointment}
              onChange={handleAppointmentChange}
              required
            >
              <option value="">Select an appointment</option>

              {appointments.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.appointmentId} — {item.patient?.firstName}{" "}
                  {item.patient?.lastName} — Dr.{" "}
                  {item.doctor?.firstName} {item.doctor?.lastName}
                </option>
              ))}
            </select>
          </div>

          {selectedAppointment && (
            <div className="consultation-form-group full-width">
              <div className="consultation-info-card">
                <h2>Selected Appointment</h2>

                <div className="consultation-info-grid">
                  <div>
                    <span>Patient</span>
                    <strong>
                      {selectedAppointment.patient?.firstName}{" "}
                      {selectedAppointment.patient?.lastName}
                    </strong>
                  </div>

                  <div>
                    <span>Doctor</span>
                    <strong>
                      Dr. {selectedAppointment.doctor?.firstName}{" "}
                      {selectedAppointment.doctor?.lastName}
                    </strong>
                  </div>

                  <div>
                    <span>Appointment ID</span>
                    <strong>{selectedAppointment.appointmentId}</strong>
                  </div>

                  <div>
                    <span>Appointment Date</span>
                    <strong>
                      {new Date(
                        selectedAppointment.appointmentDate
                      ).toLocaleDateString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="consultation-form-group full-width">
            <label>Symptoms *</label>
            <textarea
              name="symptoms"
              value={form.symptoms}
              onChange={handleChange}
              placeholder="Enter synthetic demo symptoms"
              maxLength={2000}
              required
            />
          </div>

          <div className="consultation-form-group full-width">
            <label>Diagnosis *</label>
            <textarea
              name="diagnosis"
              value={form.diagnosis}
              onChange={handleChange}
              placeholder="Enter synthetic demo diagnosis"
              maxLength={2000}
              required
            />
          </div>

          <div className="consultation-form-group full-width">
            <label>Examination Notes</label>
            <textarea
              name="examinationNotes"
              value={form.examinationNotes}
              onChange={handleChange}
              placeholder="Enter examination notes"
              maxLength={3000}
            />
          </div>

          <div className="consultation-form-group full-width">
            <label>Treatment Plan</label>
            <textarea
              name="treatmentPlan"
              value={form.treatmentPlan}
              onChange={handleChange}
              placeholder="Enter treatment plan"
              maxLength={3000}
            />
          </div>

          <div className="consultation-form-group">
            <label>Follow-up Date</label>
            <input
              type="date"
              name="followUpDate"
              value={form.followUpDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="consultation-form-actions">
          <Link
            to="/consultations"
            className="consultation-secondary-btn"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="consultation-primary-btn"
            disabled={saving || appointments.length === 0}
          >
            {saving ? "Saving..." : "Save Consultation"}
          </button>
        </div>
      </form>

      {appointments.length === 0 && (
        <p className="consultation-loading">
          No eligible appointments found. Create an appointment first.
        </p>
      )}
    </div>
  );
}

export default AddConsultation;
