
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, Users, Eye, Pencil, UserX, RefreshCw } from "lucide-react";
import api from "../../services/api";
import "../../styles/patients.css";
import LoadingSpinner from "../../components/common/LoadingSpinner";
export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/patients", {
        params: { page, limit: 10, search }
      });

      setPatients(response.data.patients || []);
      setPagination(response.data.pagination || {});
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load patients.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 300);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  const deactivatePatient = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this patient?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/patients/${id}`);
      fetchPatients();
    } catch (err) {
      window.alert(err.response?.data?.message || "Unable to deactivate patient.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <div className="patients-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PATIENT MANAGEMENT</span>
          <h1>Patients</h1>
          <p>Manage patient records and medical information.</p>
        </div>

        <Link to="/patients/add" className="primary-btn">
          <Plus size={18} /> Add Patient
        </Link>
      </div>

      <div className="patient-stats">
        <div className="patient-stat-card">
          <div className="stat-icon"><Users size={21} /></div>
          <div>
            <span>Total Patients</span>
            <h2>{pagination.total ?? 0}</h2>
          </div>
        </div>

        <div className="patient-stat-card">
          <div className="stat-icon"><UserX size={21} /></div>
          <div>
            <span>Current Page</span>
            <h2>{patients.length}</h2>
          </div>
        </div>
      </div>

      <div className="patient-panel">
        <div className="patient-panel-header">
          <div>
            <h2>Patient Directory</h2>
            <p>Search and manage registered patients.</p>
          </div>

          <button className="icon-btn" onClick={fetchPatients} title="Refresh">
           {loading ? (
  <LoadingSpinner label="" size="small" />
) : (
  <RefreshCw size={16} />
)}
          </button>
        </div>

        <div className="patient-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name, UHID, phone or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {error && <div className="patient-error">{error}</div>}

        <div className="patient-table-wrapper">
          <table className="patient-table">
            <thead>
              <tr>
                <th>UHID</th>
                <th>Patient Name</th>
                <th>Gender</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
               <tr>
  <td colSpan="8" className="table-message">
    <LoadingSpinner
      label="Loading patients..."
      size="medium"
    />
  </td>
</tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-message">
                    <Users size={30} />
                    <strong>No patients found</strong>
                    <span>Register a patient or try another search.</span>
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient._id}>
                    <td className="uhid-cell">{patient.uhid}</td>
                    <td>
                      <div className="patient-name">
                        <div className="patient-avatar">
                          {(patient.firstName?.[0] || "P").toUpperCase()}
                        </div>
                        <span>{patient.firstName} {patient.lastName}</span>
                      </div>
                    </td>
                    <td>{patient.gender}</td>
                    <td>{patient.bloodGroup || "—"}</td>
                    <td>{patient.phone}</td>
                    <td>{formatDate(patient.createdAt)}</td>
                    <td>
                      <span className={`status-pill ${patient.isActive ? "active" : "inactive"}`}>
                        {patient.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="patient-actions">
                        <Link to={`/patients/${patient._id}`} title="View">
                          <Eye size={17} />
                        </Link>
                        <Link to={`/patients/edit/${patient._id}`} title="Edit">
                          <Pencil size={17} />
                        </Link>
                        {patient.isActive && (
                          <button
                            title="Deactivate"
                            onClick={() => deactivatePatient(patient._id)}
                          >
                            <UserX size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="patient-pagination">
          <span>
            Showing {patients.length} of {pagination.total || 0} patients
          </span>
          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>
            <span>{page} / {Math.max(pagination.totalPages || 1, 1)}</span>
            <button
              disabled={page >= (pagination.totalPages || 1) || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
