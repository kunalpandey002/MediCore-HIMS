
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../../styles/billing.css";

const emptyItem = {
  description: "",
  category: "Other",
  quantity: 1,
  unitPrice: 0
};

function AddBill() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [form, setForm] = useState({
    patient: "",
    admission: "",
    discount: 0,
    tax: 0,
    paidAmount: 0,
    notes: ""
  });
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [patientRes, admissionRes] = await Promise.all([
          api.get("/patients?limit=100"),
          api.get("/admissions?limit=100")
        ]);

        setPatients(patientRes.data.patients || []);
        setAdmissions(admissionRes.data.admissions || []);
      } catch (err) {
        setError("Unable to load patients or admissions.");
      }
    };

    loadData();
  }, []);

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { ...emptyItem }]);
  };

  const removeItem = (index) => {
    setItems((prev) =>
      prev.length === 1 ? prev : prev.filter((_, i) => i !== index)
    );
  };

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0
  );

  const discount = Number(form.discount || 0);
  const tax = Number(form.tax || 0);
  const total = Math.max(0, subtotal - discount + tax);
  const paid = Number(form.paidAmount || 0);
  const outstanding = Math.max(0, total - paid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.patient) {
      setError("Please select a patient.");
      return;
    }

    if (items.some((item) => !item.description.trim() || Number(item.quantity) <= 0 || Number(item.unitPrice) < 0)) {
      setError("Enter valid bill item details.");
      return;
    }

    if (discount < 0 || tax < 0 || paid < 0 || paid > total) {
      setError("Please check discount, tax and payment amounts.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        admission: form.admission || undefined,
        items: items.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice)
        }))
      };

      const response = await api.post("/billing", payload);
      const bill = response.data.bill;

      navigate(bill?._id ? `/billing/${bill._id}` : "/billing");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create bill.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="billing-page">
      <div className="billing-heading">
        <div>
          <span className="billing-eyebrow">FINANCE MANAGEMENT</span>
          <h1>Create New Bill</h1>
          <p>Create a patient invoice and calculate outstanding amount.</p>
        </div>
        <button className="billing-secondary-btn" onClick={() => navigate("/billing")}>
          Back to Billing
        </button>
      </div>

      <form className="billing-form" onSubmit={handleSubmit}>
        <h2>Patient Information</h2>

        <div className="billing-form-grid">
          <label>
            Patient *
            <select
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value, admission: "" })}
              required
            >
              <option value="">Select Patient</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.firstName} {patient.lastName} - {patient.uhid}
                </option>
              ))}
            </select>
          </label>

          <label>
            Admission (Optional)
            <select
              value={form.admission}
              onChange={(e) => setForm({ ...form, admission: e.target.value })}
            >
              <option value="">No Admission</option>
              {admissions
                .filter((admission) =>
                  !form.patient || admission.patient?._id === form.patient
                )
                .map((admission) => (
                  <option key={admission._id} value={admission._id}>
                    {admission.admissionId} - {admission.status}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <div className="billing-section-heading">
          <h2>Bill Items</h2>
          <button type="button" className="billing-add-btn" onClick={addItem}>
            + Add Item
          </button>
        </div>

        {items.map((item, index) => (
          <div className="billing-item-card" key={index}>
            <div className="billing-item-heading">
              <strong>Item {index + 1}</strong>
              <button
                type="button"
                className="billing-remove-btn"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
              >
                Remove
              </button>
            </div>

            <div className="billing-form-grid">
              <label>
                Description *
                <input
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                  placeholder="e.g. Consultation Charges"
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={item.category}
                  onChange={(e) => updateItem(index, "category", e.target.value)}
                >
                  {["Consultation", "Bed Charges", "Medicine", "Laboratory", "Procedure", "Other"].map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, "quantity", e.target.value)}
                  required
                />
              </label>

              <label>
                Unit Price (₹)
                <input
                  type="number"
                  min="0"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                  required
                />
              </label>
            </div>

            <p className="billing-item-total">
              Item Total: ₹{(Number(item.quantity || 0) * Number(item.unitPrice || 0)).toFixed(2)}
            </p>
          </div>
        ))}

        <h2>Payment Summary</h2>

        <div className="billing-form-grid">
          <label>
            Discount (₹)
            <input
              type="number"
              min="0"
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: e.target.value })}
            />
          </label>

          <label>
            Tax (₹)
            <input
              type="number"
              min="0"
              value={form.tax}
              onChange={(e) => setForm({ ...form, tax: e.target.value })}
            />
          </label>

          <label>
            Initial Payment (₹)
            <input
              type="number"
              min="0"
              value={form.paidAmount}
              onChange={(e) => setForm({ ...form, paidAmount: e.target.value })}
            />
          </label>
        </div>

        <div className="billing-summary">
          <p>Subtotal <strong>₹{subtotal.toFixed(2)}</strong></p>
          <p>Discount <strong>− ₹{discount.toFixed(2)}</strong></p>
          <p>Tax <strong>+ ₹{tax.toFixed(2)}</strong></p>
          <p className="billing-grand-total">Total <strong>₹{total.toFixed(2)}</strong></p>
          <p>Paid <strong>₹{paid.toFixed(2)}</strong></p>
          <p>Outstanding <strong>₹{outstanding.toFixed(2)}</strong></p>
        </div>

        <label className="billing-notes-label">
          Notes
          <textarea
            rows="3"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Additional billing notes..."
          />
        </label>

        {error && <div className="billing-error">{error}</div>}

        <button type="submit" className="billing-submit-btn" disabled={loading}>
          {loading ? "Creating Bill..." : "Create Bill"}
        </button>
      </form>
    </div>
  );
}

export default AddBill;
