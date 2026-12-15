
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/appointments.css";

function AddAppointment() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    appointmentDate: "",
    appointmentTime: "",
    appointmentType: "New Consultation",
    reason: "",
    notes: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);

        const [patientResponse, doctorResponse] = await Promise.all([
          api.get("/patients", { params: { limit: 100 } }),
          api.get("/doctors", { params: { limit: 100 } })
        ]);

        setPatients(patientResponse.data.patients || []);
        setDoctors(doctorResponse.data.doctors || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load patient and doctor records."
        );
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.patient || !form.doctor) {
      setError("Please select both patient and doctor.");
      return;
    }

    if (!form.appointmentDate || !form.appointmentTime || !form.reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/appointments", {
        ...form,
        reason: form.reason.trim(),
        notes: form.notes.trim()
      });

      navigate("/appointments");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <div className="appointment-message">
        Loading patients and doctors...
      </div>
    );
  }

  return (
    <div className="appointments-page">
      <div className="appointments-heading">
        <div>
          <div className="appointments-eyebrow">
            <span className="kicker-dot" />
            PATIENT CARE / APPOINTMENTS
          </div>
          <h1>New Appointment</h1>
          <p>Schedule an appointment for a registered patient.</p>
        </div>

        <Link to="/appointments" className="appointment-refresh-btn">
          ← Back to Appointments
        </Link>
      </div>

      <form className="appointment-form-card" onSubmit={handleSubmit}>
        <div className="appointment-form-heading">
          <h2>Appointment Information</h2>
          <p>Fields marked with * are required.</p>
        </div>

        {error && <div className="appointment-error">{error}</div>}

        <div className="appointment-form-grid">
          <div className="appointment-field">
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
            {patients.length === 0 && (
              <small>No active patients found. Register a patient first.</small>
            )}
          </div>

          <div className="appointment-field">
            <label>Doctor *</label>
            <select
              name="doctor"
              value={form.doctor}
              onChange={handleChange}
              required
            >
              <option value="">Select Doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  Dr. {doctor.firstName} {doctor.lastName} — {doctor.specialization}
                </option>
              ))}
            </select>
            {doctors.length === 0 && (
              <small>No active doctors found. Register a doctor first.</small>
            )}
          </div>

          <div className="appointment-field">
            <label>Appointment Date *</label>
            <input
              type="date"
              name="appointmentDate"
              value={form.appointmentDate}
              onChange={handleChange}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </div>

          <div className="appointment-field">
            <label>Appointment Time *</label>
            <input
              type="time"
              name="appointmentTime"
              value={form.appointmentTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="appointment-field">
            <label>Appointment Type *</label>
            <select
              name="appointmentType"
              value={form.appointmentType}
              onChange={handleChange}
              required
            >
              <option value="New Consultation">New Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>

          <div className="appointment-field appointment-field-full">
            <label>Reason for Visit *</label>
            <textarea
              name="reason"
              value={form.reason}
              onChange={handleChange}
              placeholder="Enter the reason for appointment..."
              maxLength={500}
              rows={4}
              required
            />
          </div>

          <div className="appointment-field appointment-field-full">
            <label>Additional Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes..."
              maxLength={1000}
              rows={3}
            />
          </div>
        </div>

        <div className="appointment-form-footer">
          <Link to="/appointments" className="appointment-cancel-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="appointment-primary-btn"
            disabled={saving || patients.length === 0 || doctors.length === 0}
          >
            {saving ? "Creating..." : "Create Appointment"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddAppointment;
