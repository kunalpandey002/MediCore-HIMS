
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/admissions.css";

function Admissions() {
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1
  });

  const fetchAdmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admissions", {
        params: {
          page,
          limit: 10,
          search,
          status
        }
      });

      setAdmissions(response.data.admissions || []);
      setPagination(response.data.pagination || {
        total: 0,
        pages: 1
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admission records."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchAdmissions();
  }, [fetchAdmissions]);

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
    <div className="admissions-page">
      <div className="admissions-heading">
        <div>
          <div className="admissions-eyebrow">
            <span className="kicker-dot" />
            INPATIENT MANAGEMENT
          </div>
          <h1>Admissions</h1>
          <p>Manage inpatient admissions and patient stays.</p>
        </div>
        <Link to="/admissions/add" className="admission-add-btn">
          + New Admission
        </Link>
      </div>

      <div className="admissions-stats">
        <div className="admissions-stat-card">
          <span>Total Admissions</span>
          <strong>{pagination.total}</strong>
        </div>

        <div className="admissions-stat-card">
          <span>Admissions on Page</span>
          <strong>{admissions.length}</strong>
        </div>

        <div className="admissions-stat-card">
          <span>Currently Admitted</span>
          <strong>
            {admissions.filter((item) => item.status === "Admitted").length}
          </strong>
        </div>
      </div>

      <div className="admissions-toolbar">
        <input
          type="search"
          placeholder="Search patient, UHID or admission ID..."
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
          <option value="Admitted">Admitted</option>
          <option value="Discharged">Discharged</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          type="button"
          className="admissions-refresh-btn"
          onClick={fetchAdmissions}
        >
          ↻ Refresh
        </button>
      </div>

      <div className="admissions-table-card">
        <div className="admissions-table-heading">
          <div>
            <h2>Admission Records</h2>
            <p>{pagination.total} admission records found</p>
          </div>
        </div>

        {error && <div className="admissions-error">{error}</div>}

        {loading ? (
          <div className="admissions-message">
            Loading admission records...
          </div>
        ) : admissions.length === 0 ? (
          <div className="admissions-empty">
            <div className="admissions-empty-icon">✦</div>
            <h3>No Admissions Found</h3>
            <p>Admission records will appear here after patient admission.</p>
          </div>
        ) : (
          <div className="admissions-table-wrap">
            <table className="admissions-table">
              <thead>
                <tr>
                  <th>Admission ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Admission Date</th>
                  <th>Ward</th>
                  <th>Bed</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {admissions.map((item) => (
                  <tr key={item._id}>
                    <td className="admissions-id">
                      {item.admissionId}
                    </td>
                    <td>
                      <strong>{formatName(item.patient)}</strong>
                      <small>{item.patient?.uhid || "—"}</small>
                    </td>
                    <td>
                      <strong>Dr. {formatName(item.doctor)}</strong>
                      <small>{item.doctor?.specialization || "—"}</small>
                    </td>
                    <td>{formatDate(item.admissionDate)}</td>
                    <td>{item.ward?.name || "Not allocated"}</td>
                    <td>{item.bed?.bedNumber || "Not allocated"}</td>
                    <td>{item.admissionType}</td>
                    <td>
                      <span
                        className={`admissions-status status-${item.status?.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/admissions/${item._id}`}
                        className="admissions-action-link"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.pages > 1 && (
          <div className="admissions-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {pagination.pages}
            </span>

            <button
              disabled={page >= pagination.pages}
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

export default Admissions;
