
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/beds.css";

function Beds() {
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    occupied: 0,
    maintenance: 0,
  });
  const [filters, setFilters] = useState({
    ward: "",
    status: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBeds = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (filters.ward) params.ward = filters.ward;
      if (filters.status) params.status = filters.status;

      const [bedRes, wardRes] = await Promise.all([
        api.get("/beds"),
        api.get("/wards"),
      ]);

      const allBeds = bedRes.data.beds || [];
      const wardList = wardRes.data.wards || [];

      setBeds(
        allBeds.filter((bed) => {
          const wardMatch =
            !filters.ward || bed.ward?._id === filters.ward;
          const statusMatch =
            !filters.status || bed.status === filters.status;
          return wardMatch && statusMatch;
        })
      );

      setWards(wardList);

      setStats({
        total: allBeds.length,
        available: allBeds.filter((bed) => bed.status === "Available").length,
        occupied: allBeds.filter((bed) => bed.status === "Occupied").length,
        maintenance: allBeds.filter((bed) => bed.status === "Maintenance").length,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load bed records.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchBeds();
  }, [fetchBeds]);

  return (
    <div className="admissions-page beds-page">
      <div className="admissions-heading">
        <div>
          <p className="admissions-eyebrow">INPATIENT MANAGEMENT</p>
          <h1>Beds & Wards</h1>
          <p>Monitor ward capacity and bed availability.</p>
        </div>
        <Link to="/admissions" className="admission-back-link">
          ← Admissions
        </Link>
      </div>

      <div className="admission-stats-grid">
        <div className="admission-stat-card">
          <span>Total Beds</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="admission-stat-card">
          <span>Available Beds</span>
          <strong>{stats.available}</strong>
        </div>
        <div className="admission-stat-card">
          <span>Occupied Beds</span>
          <strong>{stats.occupied}</strong>
        </div>
        <div className="admission-stat-card">
          <span>Maintenance</span>
          <strong>{stats.maintenance}</strong>
        </div>
      </div>

      <div className="admissions-toolbar">
        <select
          value={filters.ward}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, ward: e.target.value }))
          }
        >
          <option value="">All Wards</option>
          {wards.map((ward) => (
            <option key={ward._id} value={ward._id}>
              {ward.name}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, status: e.target.value }))
          }
        >
          <option value="">All Bed Statuses</option>
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Maintenance">Maintenance</option>
        </select>

        <button className="admission-refresh-btn" onClick={fetchBeds}>
          ↻ Refresh
        </button>
      </div>

      {error && <div className="admission-error">{error}</div>}

      <div className="admissions-table-card">
        <div className="admissions-table-heading">
          <h2>Bed Records</h2>
          <span>{beds.length} beds found</span>
        </div>

        {loading ? (
          <div className="admission-loading">Loading beds...</div>
        ) : beds.length === 0 ? (
          <div className="admission-empty">No bed records found.</div>
        ) : (
          <div className="admissions-table-wrap">
            <table className="admissions-table">
              <thead>
                <tr>
                  <th>Bed ID</th>
                  <th>Bed Number</th>
                  <th>Ward</th>
                  <th>Bed Type</th>
                  <th>Patient</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {beds.map((bed) => (
                  <tr key={bed._id}>
                    <td>{bed.bedId}</td>
                    <td><strong>{bed.bedNumber}</strong></td>
                    <td>{bed.ward?.name || "—"}</td>
                    <td>{bed.bedType}</td>
                    <td>
                      {bed.patient
                        ? `${bed.patient.firstName} ${bed.patient.lastName}`
                        : "—"}
                    </td>
                    <td>
                      <span className={`status-badge status-${bed.status.toLowerCase()}`}>
                        {bed.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Beds;
