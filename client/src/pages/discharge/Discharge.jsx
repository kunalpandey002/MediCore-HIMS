
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/discharge.css";

function Discharge() {
  const [discharges, setDischarges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchDischarges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/discharges", {
        params: { limit: 100, search }
      });

      setDischarges(response.data.discharges || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load discharge records.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchDischarges();
  }, [fetchDischarges]);

  return (
    <div className="discharge-page">
      <div className="discharge-header">
        <div>
          <span className="discharge-eyebrow">PATIENT CARE</span>
          <h1>Discharge Management</h1>
          <p>Manage patient discharge records and summaries.</p>
        </div>

        <Link to="/discharge/add" className="discharge-primary-btn">
          + New Discharge
        </Link>
      </div>

      <div className="discharge-stats">
        <div className="discharge-stat-card">
          <span>Total Discharges</span>
          <strong>{discharges.length}</strong>
        </div>

        <div className="discharge-stat-card">
          <span>Records on Page</span>
          <strong>{discharges.length}</strong>
        </div>
      </div>

      <div className="discharge-toolbar">
        <input
          type="search"
          placeholder="Search discharge, patient or UHID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          type="button"
          className="discharge-refresh-btn"
          onClick={fetchDischarges}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="discharge-error">{error}</div>}

      <div className="discharge-table-card">
        <div className="discharge-table-heading">
          <h2>Discharge Records</h2>
          <span>{discharges.length} records found</span>
        </div>

        <div className="discharge-table-wrapper">
          <table className="discharge-table">
            <thead>
              <tr>
                <th>Discharge ID</th>
                <th>Patient</th>
                <th>Admission ID</th>
                <th>Doctor</th>
                <th>Discharge Date</th>
                <th>Diagnosis</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="discharge-empty">
                    Loading discharge records...
                  </td>
                </tr>
              ) : discharges.length === 0 ? (
                <tr>
                  <td colSpan="7" className="discharge-empty">
                    No discharge records found.
                  </td>
                </tr>
              ) : (
                discharges.map((item) => (
                  <tr key={item._id}>
                    <td className="discharge-id">{item.dischargeId}</td>

                    <td>
                      <strong>
                        {item.patient?.firstName} {item.patient?.lastName}
                      </strong>
                      <small>{item.patient?.uhid || "N/A"}</small>
                    </td>

                    <td>{item.admission?.admissionId || "N/A"}</td>

                    <td>
                      {item.doctor?.firstName} {item.doctor?.lastName}
                    </td>

                    <td>
                      {item.dischargeDate
                        ? new Date(item.dischargeDate).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td>{item.diagnosis}</td>

                    <td>
                      <Link
                        to={`/discharge/${item._id}`}
                        className="discharge-view-btn"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Discharge;
