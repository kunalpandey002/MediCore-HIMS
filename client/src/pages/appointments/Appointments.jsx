
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/appointments.css";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1
  });

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/appointments", {
        params: {
          page,
          limit: 10,
          search,
          status
        }
      });

      setAppointments(response.data.appointments || []);
      setPagination(response.data.pagination || {
        total: 0,
        totalPages: 1
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatName = (person) => {
    if (!person) return "Unknown";

    return `${person.firstName || ""} ${person.lastName || ""}`.trim();
  };

  return (
    <div className="appointments-page">
      <div className="appointments-heading">
        <div>
          <div className="appointments-eyebrow">
            <span className="kicker-dot" />
            PATIENT CARE
          </div>
          <h1>Appointments</h1>
          <p>Schedule and manage patient appointments.</p>
        </div>

        <Link to="/appointments/add" className="appointment-primary-btn">
          + New Appointment
        </Link>
      </div>

      <div className="appointment-stats">
        <div className="appointment-stat-card">
          <span>Total Appointments</span>
          <strong>{pagination.total}</strong>
        </div>

        <div className="appointment-stat-card">
          <span>Appointments on Page</span>
          <strong>{appointments.length}</strong>
        </div>
      </div>

      <div className="appointment-toolbar">
        <input
          type="search"
          placeholder="Search patient, doctor or appointment ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          type="button"
          className="appointment-refresh-btn"
          onClick={fetchAppointments}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="appointment-table-card">
        <div className="appointment-table-heading">
          <div>
            <h2>Appointment Records</h2>
            <p>{pagination.total} appointment records found</p>
          </div>
        </div>

        {error && <div className="appointment-error">{error}</div>}

        {loading ? (
          <div className="appointment-message">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="appointment-empty">
            <div className="appointment-empty-icon">✦</div>
            <h3>No Appointments Found</h3>
            <p>Create a new appointment to get started.</p>
            <Link to="/appointments/add" className="appointment-primary-btn">
              Create Appointment
            </Link>
          </div>
        ) : (
          <div className="appointment-table-wrap">
            <table className="appointment-table">
              <thead>
                <tr>
                  <th>Appointment ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((item) => (
                  <tr key={item._id}>
                    <td className="appointment-id">
                      {item.appointmentId}
                    </td>
                    <td>{formatName(item.patient)}</td>
                    <td>
                      <div className="appointment-doctor-name">
                        Dr. {formatName(item.doctor)}
                      </div>
                      <small>{item.doctor?.specialization || "—"}</small>
                    </td>
                    <td>{formatDate(item.appointmentDate)}</td>
                    <td>{item.appointmentTime}</td>
                    <td>{item.appointmentType}</td>
                    <td>
                      <span
                        className={`appointment-status status-${item.status?.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/appointments/${item._id}`}
                        className="appointment-action-link"
                      >
                        View
                      </Link>
                      <Link
                        to={`/appointments/edit/${item._id}`}
                        className="appointment-action-link"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="appointment-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {pagination.totalPages}
            </span>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Appointments;
