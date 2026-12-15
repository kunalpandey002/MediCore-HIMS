
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Stethoscope } from "lucide-react";
import api from "../../services/api";
import "../../styles/doctors.css";

const initialForm = {
  firstName: "",
  lastName: "",
  specialization: "",
  qualification: "",
  experience: "",
  phone: "",
  email: "",
  consultationFee: "",
  department: "",
  availability: []
};

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function AddDoctor() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(day)
        ? prev.availability.filter((item) => item !== day)
        : [...prev.availability, day]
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
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (
      Number(form.experience) < 0 ||
      Number(form.consultationFee) < 0
    ) {
      setError("Experience and consultation fee cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        experience: Number(form.experience || 0),
        consultationFee: Number(form.consultationFee || 0)
      };

      await api.post("/doctors", payload);

      navigate("/doctors");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to register doctor."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="doctors-page">
      <div className="doctors-heading">
        <div>
          <span className="page-eyebrow">MEDICAL STAFF</span>
          <h1>Add New Doctor</h1>
          <p>Register a doctor in the MediCore system.</p>
        </div>

        <Link to="/doctors" className="doctor-refresh-btn">
          <ArrowLeft size={17} />
          Back to Doctors
        </Link>
      </div>

      <form className="doctor-form-card" onSubmit={handleSubmit}>
        <div className="doctor-form-title">
          <div className="doctor-stat-icon">
            <Stethoscope size={22} />
          </div>
          <div>
            <h3>Doctor Information</h3>
            <p>Enter the professional and contact details.</p>
          </div>
        </div>

        {error && <div className="doctor-error">{error}</div>}

        <div className="doctor-form-grid">
          <div className="doctor-field">
            <label>First Name *</label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Enter first name"
              required
            />
          </div>

          <div className="doctor-field">
            <label>Last Name *</label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Enter last name"
              required
            />
          </div>

          <div className="doctor-field">
            <label>Specialization *</label>
            <input
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              placeholder="e.g. Cardiology"
              required
            />
          </div>

          <div className="doctor-field">
            <label>Qualification *</label>
            <input
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
              placeholder="e.g. MBBS, MD"
              required
            />
          </div>

          <div className="doctor-field">
            <label>Experience (Years)</label>
            <input
              type="number"
              name="experience"
              min="0"
              value={form.experience}
              onChange={handleChange}
              placeholder="e.g. 5"
            />
          </div>

          <div className="doctor-field">
            <label>Department</label>
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="e.g. General Medicine"
            />
          </div>

          <div className="doctor-field">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              maxLength="10"
              value={form.phone}
              onChange={handleChange}
              placeholder="10-digit phone number"
              required
            />
          </div>

          <div className="doctor-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="doctor@example.com"
            />
          </div>

          <div className="doctor-field">
            <label>Consultation Fee (₹)</label>
            <input
              type="number"
              name="consultationFee"
              min="0"
              value={form.consultationFee}
              onChange={handleChange}
              placeholder="e.g. 500"
            />
          </div>
        </div>

        <div className="doctor-availability">
          <label>Available Days</label>
          <p>Select the days when this doctor is available.</p>

          <div className="doctor-days">
            {weekdays.map((day) => (
              <button
                type="button"
                key={day}
                className={
                  form.availability.includes(day) ? "selected" : ""
                }
                onClick={() => toggleDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="doctor-form-footer">
          <Link to="/doctors" className="doctor-cancel-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="doctor-primary-btn"
            disabled={loading}
          >
            <Save size={17} />
            {loading ? "Saving..." : "Register Doctor"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddDoctor;
