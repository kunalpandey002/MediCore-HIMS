
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/payments.css";

function AddPayment() {
  const navigate = useNavigate();

  const [bills, setBills] = useState([]);
  const [form, setForm] = useState({
    bill: "",
    amount: "",
    paymentMethod: "UPI",
    transactionId: "",
    paymentDate: new Date().toISOString().slice(0, 10),
    notes: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const response = await api.get("/billing", {
          params: { limit: 100 }
        });
        setBills(response.data.bills || []);
      } catch {
        setError("Unable to load invoices.");
      }
    };

    fetchBills();
  }, []);

  const selectedBill = bills.find((bill) => bill._id === form.bill);
  const outstanding = Number(selectedBill?.outstandingAmount || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const amount = Number(form.amount);

    if (!form.bill) {
      setError("Please select an invoice.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0 || amount > outstanding) {
      setError(`Enter an amount up to ₹${outstanding.toFixed(2)}.`);
      return;
    }

    try {
      setLoading(true);

      await api.post("/payments", {
        ...form,
        amount
      });

      navigate("/payments");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to record payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-form-page">
      <div className="payment-heading">
        <div>
          <span className="payment-eyebrow">FINANCE MANAGEMENT</span>
          <h1>Record Payment</h1>
          <p>Record a payment against an existing invoice.</p>
        </div>

        <button
          type="button"
          className="payment-back-btn"
          onClick={() => navigate("/payments")}
        >
          Back to Payments
        </button>
      </div>

      <form className="payment-card" onSubmit={handleSubmit}>
        <h2>Invoice Information</h2>

        <div className="payment-grid">
          <label>
            Select Invoice *
            <select
              value={form.bill}
              onChange={(e) =>
                setForm({
                  ...form,
                  bill: e.target.value,
                  amount: ""
                })
              }
              required
            >
              <option value="">Select Invoice</option>
              {bills
                .filter((bill) => Number(bill.outstandingAmount) > 0)
                .map((bill) => (
                  <option key={bill._id} value={bill._id}>
                    {bill.billId} - {bill.patient?.firstName}{" "}
                    {bill.patient?.lastName}
                  </option>
                ))}
            </select>
          </label>

          <label>
            Outstanding Amount
            <input value={`₹${outstanding.toFixed(2)}`} readOnly />
          </label>

          <label>
            Payment Amount (₹) *
            <input
              type="number"
              min="0.01"
              max={outstanding}
              step="0.01"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
              required
            />
          </label>

          <label>
            Payment Method *
            <select
              value={form.paymentMethod}
              onChange={(e) =>
                setForm({ ...form, paymentMethod: e.target.value })
              }
            >
              {["Cash", "Card", "UPI", "Bank Transfer", "Other"].map(
                (method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Transaction ID
            <input
              value={form.transactionId}
              onChange={(e) =>
                setForm({ ...form, transactionId: e.target.value })
              }
              placeholder="Optional transaction reference"
            />
          </label>

          <label>
            Payment Date *
            <input
              type="date"
              value={form.paymentDate}
              onChange={(e) =>
                setForm({ ...form, paymentDate: e.target.value })
              }
              required
            />
          </label>
        </div>

        <label className="payment-notes">
          Notes
          <textarea
            rows="3"
            value={form.notes}
            onChange={(e) =>
              setForm({ ...form, notes: e.target.value })
            }
            placeholder="Additional payment notes..."
          />
        </label>

        {error && <div className="payment-error">{error}</div>}

        <div className="payment-actions">
          <button
            type="submit"
            className="payment-submit-btn"
            disabled={loading}
          >
            {loading ? "Recording Payment..." : "Record Payment"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddPayment;
