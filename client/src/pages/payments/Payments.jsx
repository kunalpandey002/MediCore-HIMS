
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/payments.css";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/payments", {
        params: { limit: 100, search }
      });

      setPayments(response.data.payments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load payments.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const totalCollected = payments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const currency = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  return (
    <div className="payments-page">
      <div className="payments-header">
        <div>
          <span className="payments-eyebrow">FINANCE MANAGEMENT</span>
          <h1>Payments</h1>
          <p>Track patient payments and transaction records.</p>
        </div>

        <Link to="/payments/add" className="payments-primary-btn">
          <span>＋</span> Record Payment
        </Link>
      </div>

      <div className="payments-stats">
        <div className="payments-stat-card">
          <div className="payments-stat-icon">↗</div>
          <div>
            <span>Total Transactions</span>
            <strong>{payments.length}</strong>
          </div>
        </div>

        <div className="payments-stat-card">
          <div className="payments-stat-icon collected">₹</div>
          <div>
            <span>Total Collected</span>
            <strong>{currency(totalCollected)}</strong>
          </div>
        </div>
      </div>

      <div className="payments-toolbar">
        <div className="payments-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search payment, invoice or patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          onClick={fetchPayments}
          className="payments-refresh-btn"
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="payments-error">{error}</div>}

      <div className="payments-table-card">
        <div className="payments-table-heading">
          <div>
            <h2>Payment Transactions</h2>
            <p>All recorded patient payment transactions</p>
          </div>
          <span>{payments.length} Records</span>
        </div>

        <div className="payments-table-wrapper">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Invoice ID</th>
                <th>Patient</th>
                <th>Payment Date</th>
                <th>Method</th>
                <th>Transaction ID</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="payments-empty">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="payments-empty">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment._id}>
                    <td className="payment-id">{payment.paymentId}</td>
                    <td>{payment.bill?.billId || "N/A"}</td>
                    <td>
                      {payment.patient?.firstName}{" "}
                      {payment.patient?.lastName}
                    </td>
                    <td>
                      {new Date(payment.paymentDate).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <span className="payment-method">
                        {payment.paymentMethod}
                      </span>
                    </td>
                    <td>{payment.transactionId || "—"}</td>
                    <td className="payment-amount">
                      {currency(payment.amount)}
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

export default Payments;
