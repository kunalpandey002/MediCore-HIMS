
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Stethoscope,
  Phone,
  Mail,
  Briefcase,
  CalendarDays,
  IndianRupee,
  GraduationCap,
  UserRound
} from "lucide-react";
import api from "../../services/api";
import "../../styles/doctors.css";

function DoctorDetails() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await api.get(`/doctors/${id}`);
        setDoctor(response.data.doctor);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load doctor.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  if (loading) {
    return <div className="doctor-empty">Loading doctor details...</div>;
  }

  if (error || !doctor) {
    return (
      <div className="doctors-page">
        <div className="doctor-error">{error || "Doctor not found."}</div>
        <Link to="/doctors" className="doctor-primary-btn">
          <ArrowLeft size={17} /> Back to Doctors
        </Link>
      </div>
    );
  }

  const Detail = ({ icon: Icon, label, value }) => (
    <div className="doctor-detail-item">
      <div className="doctor-detail-icon"><Icon size={18} /></div>
      <div>
        <span>{label}</span>
        <strong>{value || "Not provided"}</strong>
      </div>
    </div>
  );

  return (
    <div className="doctors-page">
      <div className="doctors-heading">
        <div>
          <span className="page-eyebrow">DOCTOR PROFILE</span>
          <h1>Doctor Details</h1>
          <p>View professional and contact information.</p>
        </div>

        <div className="doctor-detail-actions">
          <Link to="/doctors" className="doctor-refresh-btn">
            <ArrowLeft size={17} /> Back
          </Link>
          <Link to={`/doctors/edit/${doctor._id}`} className="doctor-primary-btn">
            <Pencil size={16} /> Edit Doctor
          </Link>
        </div>
      </div>

      <div className="doctor-profile-card">
        <div className="doctor-profile-avatar">
          <Stethoscope size={32} />
        </div>
        <div className="doctor-profile-info">
          <span className="doctor-profile-id">{doctor.doctorId}</span>
          <h2>Dr. {doctor.firstName} {doctor.lastName}</h2>
          <p>{doctor.specialization}</p>
          <span className="doctor-status active">Active</span>
        </div>
      </div>

      <div className="doctor-details-grid">
        <section className="doctor-detail-card">
          <h3><UserRound size={18} /> Professional Information</h3>
          <Detail icon={GraduationCap} label="Qualification" value={doctor.qualification} />
          <Detail icon={Briefcase} label="Department" value={doctor.department} />
          <Detail icon={CalendarDays} label="Experience" value={`${doctor.experience || 0} Years`} />
          <Detail icon={IndianRupee} label="Consultation Fee" value={`₹${doctor.consultationFee || 0}`} />
        </section>

        <section className="doctor-detail-card">
          <h3><Phone size={18} /> Contact Information</h3>
          <Detail icon={Phone} label="Phone Number" value={doctor.phone} />
          <Detail icon={Mail} label="Email Address" value={doctor.email} />
        </section>

        <section className="doctor-detail-card">
          <h3><CalendarDays size={18} /> Availability</h3>
          <div className="doctor-detail-days">
            {doctor.availability?.length ? (
              doctor.availability.map((day) => (
                <span key={day}>{day}</span>
              ))
            ) : (
              <p>No availability added.</p>
            )}
          </div>
        </section>
      </div>

      <div className="doctor-record-footer">
        Registered: {new Date(doctor.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}

export default DoctorDetails;
