
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Stethoscope,
  Users,
  Pencil,
  Eye,
  UserRound,
  RefreshCw
} from "lucide-react";
import api from "../../services/api";
import "../../styles/doctors.css";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1
  });

  const fetchDoctors = async (page = 1, query = search) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors", {
        params: { search: query, page, limit: 10 }
      });

      setDoctors(response.data.doctors || []);
      setPagination(response.data.pagination || {
        page: 1,
        total: 0,
        totalPages: 1
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors(1, "");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors(1, search);
  };

  const activeDoctors = doctors.filter((doctor) => doctor.isActive).length;

  return (
    <div className="doctors-page">
      <div className="doctors-heading">
        <div>
          <span className="page-eyebrow">MEDICAL STAFF</span>
          <h1>Doctor Management</h1>
          <p>Manage doctors, specializations and availability.</p>
        </div>

        <Link to="/doctors/add" className="doctor-primary-btn">
          <Plus size={18} />
          Add Doctor
        </Link>
      </div>

      <div className="doctor-stats">
        <div className="doctor-stat-card">
          <div className="doctor-stat-icon">
            <Stethoscope size={22} />
          </div>
          <div>
            <span>Total Doctors</span>
            <h2>{pagination.total}</h2>
          </div>
        </div>

        <div className="doctor-stat-card">
          <div className="doctor-stat-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Doctors on Page</span>
            <h2>{activeDoctors}</h2>
          </div>
        </div>
      </div>

      <div className="doctors-toolbar">
        <form className="doctor-search" onSubmit={handleSearch}>
          <Search size={19} />
          <input
            type="text"
            placeholder="Search name, ID, specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <button
          className="doctor-refresh-btn"
          onClick={() => fetchDoctors(pagination.page)}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="doctors-table-card">
        <div className="doctors-table-heading">
          <div>
            <h3>Registered Doctors</h3>
            <p>{pagination.total} doctor records found</p>
          </div>
        </div>

        {error && <div className="doctor-error">{error}</div>}

        {loading ? (
          <div className="doctor-empty">Loading doctors...</div>
        ) : doctors.length === 0 ? (
          <div className="doctor-empty">
            <Stethoscope size={38} />
            <h3>No doctors found</h3>
            <p>Add your first doctor to get started.</p>
            <Link to="/doctors/add" className="doctor-primary-btn">
              <Plus size={17} />
              Add Doctor
            </Link>
          </div>
        ) : (
          <div className="doctors-table-wrap">
            <table className="doctors-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Doctor ID</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>
                      <div className="doctor-name-cell">
                        <div className="doctor-avatar">
                          <UserRound size={19} />
                        </div>
                        <strong>
                          Dr. {doctor.firstName} {doctor.lastName}
                        </strong>
                      </div>
                    </td>
                    <td>{doctor.doctorId}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.qualification}</td>
                    <td>{doctor.experience || 0} Years</td>
                    <td>{doctor.phone}</td>
                    <td>
                      <span className="doctor-status active">
                        Active
                      </span>
                    </td>
                    <td>
                      <div className="doctor-actions">
                        <Link
                          to={`/doctors/${doctor._id}`}
                          title="View Doctor"
                        >
                          <Eye size={17} />
                        </Link>
                        <Link
                          to={`/doctors/edit/${doctor._id}`}
                          title="Edit Doctor"
                        >
                          <Pencil size={17} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="doctor-pagination">
            <button
              disabled={pagination.page <= 1}
              onClick={() => fetchDoctors(pagination.page - 1)}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchDoctors(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Doctors;
