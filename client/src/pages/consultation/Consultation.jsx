
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/consultations.css";

function Consultation() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchConsultations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/consultations", {
        params: { page: 1, limit: 100, search },
      });

      const data = response.data?.data || response.data;
      setConsultations(
        Array.isArray(data)
          ? data
          : data.consultations || data.records || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load consultation records."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="consultation-page">
      <div className="consultation-page-header">
        <div>
          <p className="consultation-eyebrow">PATIENT CARE</p>
          <h1>Consultations</h1>
          <p>View and manage patient consultation records.</p>
        </div>

        <Link to="/consultations/add" className="consultation-add-btn">
          + Add Consultation
        </Link>
      </div>

      <div className="consultation-stats">
        <div className="consultation-stat-card">
          <span>Total Consultations</span>
          <strong>{consultations.length}</strong>
        </div>

        <div className="consultation-stat-card">
          <span>Consultations on Page</span>
          <strong>{consultations.length}</strong>
        </div>
      </div>

      <div className="consultation-table-card">
        <div className="consultation-table-heading">
          <h2>Consultation Records</h2>
          <button
            className="consultation-refresh-btn"
            onClick={fetchConsultations}
            type="button"
          >
            ↻ Refresh
          </button>
        </div>

        <div className="consultation-toolbar">
          <input
            className="consultation-search"
            type="text"
            placeholder="Search consultation, patient or doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && <p className="consultation-error">{error}</p>}

        <p className="consultation-loading">
          {loading
            ? "Loading records..."
            : `${consultations.length} records found`}
        </p>

        {!loading && (
          <div className="consultation-table-wrap">
            <table className="consultation-table">
              <thead>
                <tr>
                  <th>Consultation ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Appointment ID</th>
                  <th>Diagnosis</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {consultations.length > 0 ? (
                  consultations.map((item) => (
                    <tr key={item._id}>
                      <td className="consultation-id">
                        {item.consultationId}
                      </td>
                      <td>
                        {item.patient?.firstName} {item.patient?.lastName}
                      </td>
                      <td>
                        Dr. {item.doctor?.firstName} {item.doctor?.lastName}
                      </td>
                      <td>{item.appointment?.appointmentId || "—"}</td>
                      <td>
                        {item.diagnosis
                          ? `${item.diagnosis.slice(0, 25)}${item.diagnosis.length > 25 ? "..." : ""}`
                          : "—"}
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <Link
                          to={`/consultations/${item._id}`}
                          className="consultation-view-link"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="consultation-empty">
                      No consultation records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Consultation;
