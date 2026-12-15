
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/billing.css";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

function Billing() {
  const [bills, setBills] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    unpaid: 0,
    outstanding: 0
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBills = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/billing", {
        params: { search, status, limit: 100 }
      });

      const records = response.data.bills || [];
      setBills(records);

      setStats({
        total: records.length,
        paid: records.filter((bill) => bill.status === "Paid").length,
        unpaid: records.filter((bill) => bill.status === "Unpaid").length,
        outstanding: records.reduce(
          (sum, bill) => sum + Number(bill.outstandingAmount || 0),
          0
        )
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load billing records.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  return (
    <div className="billing-page">
      <div className="billing-heading">
        <div>
          <span className="billing-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Billing & Invoices</h1>
          <p>Manage patient invoices, charges and outstanding balances.</p>
        </div>

        <Link to="/billing/add" className="billing-primary-btn">
          + Create New Bill
        </Link>
      </div>

      <div className="billing-stats">
        <div className="billing-stat-card">
          <span>Total Bills</span>
          <strong>{stats.total}</strong>
          <small>Invoices found</small>
        </div>

        <div className="billing-stat-card">
          <span>Paid Bills</span>
          <strong>{stats.paid}</strong>
          <small>Fully settled</small>
        </div>

        <div className="billing-stat-card">
          <span>Unpaid Bills</span>
          <strong>{stats.unpaid}</strong>
          <small>Payment pending</small>
        </div>

        <div className="billing-stat-card">
          <span>Outstanding Amount</span>
          <strong>{formatCurrency(stats.outstanding)}</strong>
          <small>Balance remaining</small>
        </div>
      </div>

      <div className="billing-toolbar">
        <div className="billing-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search bill ID, patient or UHID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All Bill Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Partially Paid">Partially Paid</option>
        </select>

        <button
          type="button"
          className="billing-refresh-btn"
          onClick={fetchBills}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="billing-error">{error}</div>}

      <div className="billing-table-card">
        <div className="billing-table-header">
          <div>
            <h2>Invoice Records</h2>
            <p>{bills.length} billing records found</p>
          </div>
        </div>

        {loading ? (
          <div className="billing-message">Loading billing records...</div>
        ) : bills.length === 0 ? (
          <div className="billing-message">
            <span className="billing-empty-icon">₹</span>
            <h3>No invoices found</h3>
            <p>Create a new bill to get started.</p>
          </div>
        ) : (
          <div className="billing-table-wrapper">
            <table className="billing-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient</th>
                  <th>Bill Date</th>
                  <th>Total Amount</th>
                  <th>Paid Amount</th>
                  <th>Outstanding</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {bills.map((bill) => (
                  <tr key={bill._id}>
                    <td className="billing-id">{bill.billId}</td>
                    <td>
                      <strong>
                        {bill.patient
                          ? `${bill.patient.firstName} ${bill.patient.lastName}`
                          : "Unknown Patient"}
                      </strong>
                      <small>{bill.patient?.uhid || "—"}</small>
                    </td>
                    <td>
                      {new Date(bill.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td>{formatCurrency(bill.totalAmount)}</td>
                    <td>{formatCurrency(bill.paidAmount)}</td>
                    <td className="billing-outstanding">
                      {formatCurrency(bill.outstandingAmount)}
                    </td>
                    <td>
                      <span
                        className={`billing-status ${String(
                          bill.status
                        ).toLowerCase().replaceAll(" ", "-")}`}
                      >
                        {bill.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/billing/${bill._id}`}
                        className="billing-view-btn"
                      >
                        View Invoice
                      </Link>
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

export default Billing;
