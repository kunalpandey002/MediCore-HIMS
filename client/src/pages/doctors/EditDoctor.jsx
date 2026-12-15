
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Stethoscope } from "lucide-react";
import api from "../../services/api";
import "../../styles/doctors.css";

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

function EditDoctor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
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
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await api.get(`/doctors/${id}`);
        const doctor = response.data.doctor;

        setForm({
          firstName: doctor.firstName || "",
          lastName: doctor.lastName || "",
          specialization: doctor.specialization || "",
          qualification: doctor.qualification || "",
          experience: doctor.experience ?? 0,
          phone: doctor.phone || "",
          email: doctor.email || "",
          consultationFee: doctor.consultationFee ?? 0,
          department: doctor.department || "",
          availability: doctor.availability || []
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load doctor.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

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
      form.experience < 0 ||
      form.consultationFee < 0
    ) {
      setError("Experience and fee cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      await api.put(`/doctors/${id}`, {
        ...form,
        experience: Number(form.experience),
        consultationFee: Number(form.consultationFee)
      });

      navigate(`/doctors/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update doctor.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="doctor-empty">Loading doctor information...</div>;
  }

  return (
    <div className="doctors-page">
      <div className="doctors-heading">
        <div>
          <span className="page-eyebrow">MEDICAL STAFF</span>
          <h1>Edit Doctor</h1>
          <p>Update doctor professional and contact details.</p>
        </div>

        <Link to={`/doctors/${id}`} className="doctor-refresh-btn">
          <ArrowLeft size={17} /> Back to Profile
        </Link>
      </div>

      <form className="doctor-form-card" onSubmit={handleSubmit}>
        <div className="doctor-form-title">
          <div className="doctor-stat-icon">
            <Stethoscope size={22} />
          </div>
          <div>
            <h3>Update Doctor Information</h3>
            <p>Modify the required details below.</p>
          </div>
        </div>

        {error && <div className="doctor-error">{error}</div>}

        <div className="doctor-form-grid">
          {[
            ["firstName", "First Name"],
            ["lastName", "Last Name"],
            ["specialization", "Specialization"],
            ["qualification", "Qualification"],
            ["experience", "Experience (Years)"],
            ["department", "Department"],
            ["phone", "Phone Number"],
            ["email", "Email Address"],
            ["consultationFee", "Consultation Fee (₹)"]
          ].map(([name, label]) => (
            <div className="doctor-field" key={name}>
              <label>{label}{["firstName", "lastName", "specialization", "qualification", "phone"].includes(name) ? " *" : ""}</label>
              <input
                name={name}
                type={["experience", "consultationFee"].includes(name) ? "number" : name === "email" ? "email" : "text"}
                min={["experience", "consultationFee"].includes(name) ? "0" : undefined}
                maxLength={name === "phone" ? 10 : undefined}
                value={form[name]}
                onChange={handleChange}
                required={["firstName", "lastName", "specialization", "qualification", "phone"].includes(name)}
              />
            </div>
          ))}
        </div>

        <div className="doctor-availability">
          <label>Available Days</label>
          <p>Select the doctor's working days.</p>
          <div className="doctor-days">
            {weekdays.map((day) => (
              <button
                type="button"
                key={day}
                className={form.availability.includes(day) ? "selected" : ""}
                onClick={() => toggleDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="doctor-form-footer">
          <Link to={`/doctors/${id}`} className="doctor-cancel-btn">
            Cancel
          </Link>
          <button type="submit" className="doctor-primary-btn" disabled={saving}>
            <Save size={17} />
            {saving ? "Updating..." : "Update Doctor"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditDoctor;
