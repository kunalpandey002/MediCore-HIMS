
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Users,
  CalendarDays,
  BedDouble,
  Receipt,
  IndianRupee,
  CreditCard,
  RefreshCw,
  Printer,
  Activity,
  Download,
  CheckCircle2,
  Clock3,
  XCircle
} from "lucide-react";
import api from "../../services/api";
import "../../styles/reports.css";

const today = new Date();
const localDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getPatientName = (patient) => {
  if (!patient) return "Unknown patient";
  return `${patient.firstName || ""} ${patient.lastName || ""}`.trim() || "Unknown patient";
};

const getDateValue = (record, type) => {
  if (type === "appointments") return record.appointmentDate || record.createdAt;
  if (type === "admissions") return record.admissionDate || record.createdAt;
  if (type === "discharges") return record.dischargeDate || record.createdAt;
  if (type === "payments") return record.paymentDate || record.createdAt;
  if (type === "billing") return record.invoiceDate || record.billDate || record.createdAt;
  return record.createdAt;
};

const isWithinRange = (record, type, from, to) => {
  const value = getDateValue(record, type);
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const day = localDate(date);
  return (!from || day >= from) && (!to || day <= to);
};

function SummaryCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="report-summary-card">
      <div className={`report-summary-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div className="report-summary-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </article>
  );
}

function ReportTable({ title, icon: Icon, records, type, columns, emptyText }) {
  return (
    <section className="report-panel">
      <div className="report-panel-heading">
        <div className="report-panel-title">
          <span className="report-panel-icon"><Icon size={17} /></span>
          <div>
            <h2>{title}</h2>
            <p>{records.length} records in selected period</p>
          </div>
        </div>
      </div>

      <div className="report-table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.label}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="report-empty-cell">
                  {emptyText}
                </td>
              </tr>
            ) : (
              records.slice(0, 8).map((record) => (
                <tr key={record._id}>
                  {columns.map((column) => (
                    <td key={column.label}>
                      {column.render
                        ? column.render(record)
                        : record[column.key] || "N/A"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Reports() {
  const [data, setData] = useState({
    patients: [],
    appointments: [],
    admissions: [],
    discharges: [],
    bills: [],
    payments: [],
    totals: {}
  });

  const [fromDate, setFromDate] = useState(
    localDate(new Date(today.getFullYear(), today.getMonth(), 1))
  );
  const [toDate, setToDate] = useState(localDate(today));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        patientsRes,
        appointmentsRes,
        admissionsRes,
        dischargesRes,
        billsRes,
        paymentsRes
      ] = await Promise.all([
        api.get("/patients", { params: { page: 1, limit: 100 } }),
        api.get("/appointments", { params: { page: 1, limit: 100 } }),
        api.get("/admissions", { params: { page: 1, limit: 100 } }),
        api.get("/discharges", { params: { page: 1, limit: 100 } }),
        api.get("/billing", { params: { page: 1, limit: 100 } }),
        api.get("/payments", { params: { page: 1, limit: 100 } })
      ]);

      setData({
        patients: patientsRes.data.patients || [],
        appointments: appointmentsRes.data.appointments || [],
        admissions: admissionsRes.data.admissions || [],
        discharges: dischargesRes.data.discharges || [],
        bills: billsRes.data.bills || [],
        payments: paymentsRes.data.payments || [],
        totals: {
          patients: patientsRes.data.pagination?.total ?? 0,
          appointments: appointmentsRes.data.pagination?.total ?? 0,
          admissions: admissionsRes.data.pagination?.total ?? 0,
          discharges: dischargesRes.data.pagination?.total ?? 0,
          bills: billsRes.data.pagination?.total ?? 0,
          payments: paymentsRes.data.pagination?.total ?? 0
        }
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load reports. Please check the server connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const reportData = useMemo(() => {
    const filter = (records, type) =>
      records.filter((record) =>
        isWithinRange(record, type, fromDate, toDate)
      );

    const patients = filter(data.patients, "patients");
    const appointments = filter(data.appointments, "appointments");
    const admissions = filter(data.admissions, "admissions");
    const discharges = filter(data.discharges, "discharges");
    const bills = filter(data.bills, "billing");
    const payments = filter(data.payments, "payments");

    const totalBilled = bills.reduce(
      (sum, bill) => sum + Number(bill.totalAmount || 0),
      0
    );

    const pendingDues = bills.reduce(
      (sum, bill) => sum + Number(bill.outstandingAmount || 0),
      0
    );

    const collected = payments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    );

    return {
      patients,
      appointments,
      admissions,
      discharges,
      bills,
      payments,
      totalBilled,
      pendingDues,
      collected,
      completedAppointments: appointments.filter((item) => item.status === "Completed").length,
      cancelledAppointments: appointments.filter((item) => item.status === "Cancelled").length,
      scheduledAppointments: appointments.filter((item) =>
        ["Scheduled", "Confirmed"].includes(item.status)
      ).length,
      activeAdmissions: admissions.filter((item) => item.status === "Admitted").length,
      paidBills: bills.filter((item) => item.status === "Paid").length,
      unpaidBills: bills.filter((item) =>
        ["Unpaid", "Partially Paid"].includes(item.status)
      ).length
    };
  }, [data, fromDate, toDate]);

  const handlePrint = () => window.print();

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <div className="section-kicker">
            <span className="kicker-dot" />
            MEDICORE / ANALYTICS
          </div>
          <h1>Hospital Reports</h1>
          <p>Review hospital operations, patient activity and financial performance.</p>
        </div>

        <div className="reports-header-actions">
          <button
            type="button"
            className="report-action-btn"
            onClick={loadReports}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "refresh-spinning" : ""} />
            Refresh
          </button>
          <button
            type="button"
            className="report-action-btn report-print-btn"
            onClick={handlePrint}
            disabled={loading || Boolean(error)}
          >
            <Printer size={15} />
            Print Report
          </button>
        </div>
      </div>

      <section className="report-filter-panel">
        <div>
          <strong>Report period</strong>
          <p>Select a date range to filter the report data.</p>
        </div>
        <div className="report-date-fields">
          <label>
            From
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setToDate(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="report-reset-btn"
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
          >
            All dates
          </button>
        </div>
      </section>

      {error && (
        <div className="reports-error">
          <XCircle size={17} />
          <span>{error}</span>
          <button type="button" onClick={loadReports}>Retry</button>
        </div>
      )}

      <div className="report-section-heading">
        <div>
          <h2>Hospital Overview</h2>
          <p>Summary for the selected date range</p>
        </div>
        <span className="report-live-label">
          <span /> LIVE DATA
        </span>
      </div>

      <div className={`report-summary-grid ${loading ? "reports-loading" : ""}`}>
        <SummaryCard
          icon={Users}
          label="Patient Registrations"
          value={loading ? "..." : reportData.patients.length}
          note="Records in selected period"
          tone="blue"
        />
        <SummaryCard
          icon={CalendarDays}
          label="Appointments"
          value={loading ? "..." : reportData.appointments.length}
          note={`${reportData.completedAppointments} completed`}
          tone="cyan"
        />
        <SummaryCard
          icon={BedDouble}
          label="Admissions"
          value={loading ? "..." : reportData.admissions.length}
          note={`${reportData.activeAdmissions} currently admitted`}
          tone="violet"
        />
        <SummaryCard
          icon={Activity}
          label="Discharges"
          value={loading ? "..." : reportData.discharges.length}
          note="Discharge records"
          tone="green"
        />
        <SummaryCard
          icon={Receipt}
          label="Total Billing"
          value={loading ? "..." : formatCurrency(reportData.totalBilled)}
          note={`${reportData.bills.length} invoices in period`}
          tone="orange"
        />
        <SummaryCard
          icon={CreditCard}
          label="Payments Collected"
          value={loading ? "..." : formatCurrency(reportData.collected)}
          note={`${reportData.payments.length} transactions`}
          tone="pink"
        />
      </div>

      <div className="report-finance-grid">
        <div className="report-finance-card">
          <div className="report-finance-icon"><IndianRupee size={18} /></div>
          <div>
            <span>Outstanding Dues</span>
            <strong>{loading ? "..." : formatCurrency(reportData.pendingDues)}</strong>
            <small>{reportData.unpaidBills} unpaid / partially paid invoices</small>
          </div>
        </div>
        <div className="report-finance-card">
          <div className="report-finance-icon collected"><CheckCircle2 size={18} /></div>
          <div>
            <span>Appointment Completion</span>
            <strong>{loading ? "..." : reportData.appointments.length
              ? `${Math.round((reportData.completedAppointments / reportData.appointments.length) * 100)}%`
              : "0%"}</strong>
            <small>{reportData.cancelledAppointments} cancelled · {reportData.scheduledAppointments} scheduled</small>
          </div>
        </div>
        <div className="report-finance-card">
          <div className="report-finance-icon pending"><Clock3 size={18} /></div>
          <div>
            <span>Invoice Status</span>
            <strong>{loading ? "..." : `${reportData.paidBills} Paid`}</strong>
            <small>{reportData.unpaidBills} pending invoices</small>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="reports-loading-message">
          <RefreshCw size={18} className="refresh-spinning" />
          Loading hospital reports...
        </div>
      ) : !error ? (
        <div className="reports-tables-grid">
          <ReportTable
            title="Recent Patient Registrations"
            icon={Users}
            records={reportData.patients}
            emptyText="No patient registrations in this period."
            columns={[
              { label: "Patient", render: (item) => getPatientName(item) },
              { label: "UHID", key: "uhid" },
              { label: "Registered", render: (item) => formatDate(item.createdAt) }
            ]}
          />
          <ReportTable
            title="Appointment Summary"
            icon={CalendarDays}
            records={reportData.appointments}
            emptyText="No appointments in this period."
            columns={[
              { label: "Patient", render: (item) => getPatientName(item.patient) },
              { label: "Doctor", render: (item) => item.doctor ? `Dr. ${item.doctor.firstName || ""} ${item.doctor.lastName || ""}` : "N/A" },
              { label: "Date", render: (item) => formatDate(item.appointmentDate) },
              { label: "Status", render: (item) => <span className={`report-status ${String(item.status || "").toLowerCase()}`}>{item.status || "N/A"}</span> }
            ]}
          />
          <ReportTable
            title="Admission Summary"
            icon={BedDouble}
            records={reportData.admissions}
            emptyText="No admissions in this period."
            columns={[
              { label: "Patient", render: (item) => getPatientName(item.patient) },
              { label: "Admission ID", key: "admissionId" },
              { label: "Date", render: (item) => formatDate(item.admissionDate) },
              { label: "Status", render: (item) => <span className={`report-status ${String(item.status || "").toLowerCase()}`}>{item.status || "N/A"}</span> }
            ]}
          />
          <ReportTable
            title="Discharge Summary"
            icon={Activity}
            records={reportData.discharges}
            emptyText="No discharges in this period."
            columns={[
              { label: "Patient", render: (item) => getPatientName(item.patient) },
              { label: "Discharge ID", key: "dischargeId" },
              { label: "Date", render: (item) => formatDate(item.dischargeDate) },
              { label: "Diagnosis", key: "diagnosis" }
            ]}
          />
          <ReportTable
            title="Billing Summary"
            icon={Receipt}
            records={reportData.bills}
            emptyText="No invoices in this period."
            columns={[
              { label: "Invoice ID", key: "billId" },
              { label: "Patient", render: (item) => getPatientName(item.patient) },
              { label: "Amount", render: (item) => formatCurrency(item.totalAmount) },
              { label: "Due", render: (item) => formatCurrency(item.outstandingAmount) }
            ]}
          />
          <ReportTable
            title="Payment Transactions"
            icon={CreditCard}
            records={reportData.payments}
            emptyText="No payments in this period."
            columns={[
              { label: "Payment ID", key: "paymentId" },
              { label: "Patient", render: (item) => getPatientName(item.patient) },
              { label: "Date", render: (item) => formatDate(item.paymentDate) },
              { label: "Amount", render: (item) => formatCurrency(item.amount) }
            ]}
          />
        </div>
      ) : null}

      <div className="reports-footnote">
        <Download size={14} />
        Report tables display up to 8 records per section. Summary calculations use the latest 100 records returned by each module.
      </div>
    </div>
  );
}
