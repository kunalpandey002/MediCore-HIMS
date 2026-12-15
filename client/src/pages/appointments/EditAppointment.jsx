
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/appointments.css";

function EditAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    appointmentDate: "",
    appointmentTime: "",
    appointmentType: "New Consultation",
    reason: "",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/appointments/${id}`);
        const data = response.data.appointment || response.data.data || response.data;

        setForm({
          appointmentDate: data.appointmentDate
            ? new Date(data.appointmentDate).toISOString().slice(0, 10)
            : "",
          appointmentTime: data.appointmentTime || "",
          appointmentType: data.appointmentType || "New Consultation",
          reason: data.reason || "",
          notes: data.notes || "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load appointment."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.appointmentDate || !form.appointmentTime || !form.reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      await api.put(`/appointments/${id}`, {
        ...form,
        reason: form.reason.trim(),
        notes: form.notes.trim(),
      });

      navigate(`/appointments/${id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update appointment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="appointment-message">Loading appointment...</div>;
  }

  if (error && !form.appointmentDate) {
    return (
      <div className="appointment-message appointment-error">
        {error}
        <div>
          <Link to="/appointments" className="appointment-back-btn">
            Back to Appointments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-page">
      <div className="appointment-details-header">
        <div>
          <span className="appointment-eyebrow">PATIENT CARE</span>
          <h1>Edit Appointment</h1>
          <p>Update appointment schedule and information.</p>
        </div>

        <Link to={`/appointments/${id}`} className="appointment-back-btn">
          Cancel
        </Link>
      </div>

      <form className="appointment-form-card" onSubmit={handleSubmit}>
        {error && <div className="appointment-form-error">{error}</div>}

        <div className="appointment-form-heading">
          <h2>Appointment Information</h2>
          <p>Update the required appointment details.</p>
        </div>

        <div className="appointment-form-grid">
          <div className="appointment-field">
            <label>Appointment Date *</label>
            <input
              type="date"
              name="appointmentDate"
              value={form.appointmentDate}
              onChange={handleChange}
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
              placeholder="Enter reason for appointment"
              maxLength={500}
              required
            />
          </div>

          <div className="appointment-field appointment-field-full">
            <label>Additional Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Enter additional notes"
              maxLength={1000}
            />
          </div>
        </div>

        <div className="appointment-form-footer">
          <Link to={`/appointments/${id}`} className="appointment-cancel-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="appointment-submit-btn"
            disabled={saving}
          >
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditAppointment;
