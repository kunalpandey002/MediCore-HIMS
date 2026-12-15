
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarDays,
  Stethoscope,
  BedDouble,
  IndianRupee,
  Activity,
  ArrowUpRight,
  Clock3,
  ClipboardList,
  Plus,
  RefreshCw,
  Wallet,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/dashboard.css";
import LoadingSpinner from "../../components/common/LoadingSpinner";
const initialStats = [
  {
    label: "Total Patients",
    value: "—",
    note: "Registered patient records",
    icon: Users,
    tone: "blue"
  },
  {
    label: "Today's Appointments",
    value: "—",
    note: "Scheduled for today",
    icon: CalendarDays,
    tone: "cyan"
  },
  {
    label: "Active Doctors",
    value: "—",
    note: "Available doctor profiles",
    icon: Stethoscope,
    tone: "violet"
  },
  {
    label: "Available Beds",
    value: "—",
    note: "Beds ready for allocation",
    icon: BedDouble,
    tone: "green"
  },
  {
    label: "Active Admissions",
    value: "—",
    note: "Currently admitted patients",
    icon: Activity,
    tone: "orange"
  },
  {
    label: "Pending Dues",
    value: "—",
    note: "Outstanding invoice amount",
    icon: IndianRupee,
    tone: "pink"
  }
];

const getLocalDateKey = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const formatActivityDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
};

const getPatientName = (patient) => {
  if (!patient) return "Patient";

  return `${patient.firstName || ""} ${patient.lastName || ""}`.trim() || "Patient";
};

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "Administrator";

  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    const requests = [
      api.get("/patients", { params: { page: 1, limit: 5 } }),
      api.get("/appointments", { params: { page: 1, limit: 100 } }),
      api.get("/doctors", { params: { page: 1, limit: 1 } }),
      api.get("/beds", { params: { status: "Available" } }),
      api.get("/admissions", {
        params: { status: "Admitted", page: 1, limit: 1 }
      }),
      api.get("/billing", {
        params: { status: "Unpaid", page: 1, limit: 100 }
      }),
      api.get("/billing", {
        params: { status: "Partially Paid", page: 1, limit: 100 }
      }),
      api.get("/admissions", { params: { page: 1, limit: 5 } }),
      api.get("/discharges", { params: { page: 1, limit: 5 } })
    ];

    const results = await Promise.allSettled(requests);

    const getData = (index) =>
      results[index].status === "fulfilled"
        ? results[index].value.data
        : null;

    const patientsData = getData(0);
    const appointmentsData = getData(1);
    const doctorsData = getData(2);
    const bedsData = getData(3);
    const activeAdmissionsData = getData(4);
    const unpaidBillsData = getData(5);
    const partialBillsData = getData(6);
    const admissionsData = getData(7);
    const dischargesData = getData(8);

    const todayKey = getLocalDateKey();

    const todaysAppointments = (appointmentsData?.appointments || []).filter(
      (appointment) => {
        const appointmentDate = appointment.appointmentDate;

        if (!appointmentDate) return false;

        return getLocalDateKey(appointmentDate) === todayKey;
      }
    );

    const unpaidBills = unpaidBillsData?.bills || [];
    const partialBills = partialBillsData?.bills || [];

    const pendingDues = [...unpaidBills, ...partialBills].reduce(
      (total, bill) => total + (Number(bill.outstandingAmount) || 0),
      0
    );

    const values = [
      {
        label: "Total Patients",
        value: patientsData?.pagination?.total ?? "—",
        note: "Registered patient records",
        icon: Users,
        tone: "blue"
      },
      {
        label: "Today's Appointments",
        value: appointmentsData ? todaysAppointments.length : "—",
        note: "Scheduled for today",
        icon: CalendarDays,
        tone: "cyan"
      },
      {
        label: "Active Doctors",
        value: doctorsData?.pagination?.total ?? "—",
        note: "Active doctor profiles",
        icon: Stethoscope,
        tone: "violet"
      },
      {
        label: "Available Beds",
        value: bedsData?.total ?? "—",
        note: "Beds ready for allocation",
        icon: BedDouble,
        tone: "green"
      },
      {
        label: "Active Admissions",
        value: activeAdmissionsData?.pagination?.total ?? "—",
        note: "Currently admitted patients",
        icon: Activity,
        tone: "orange"
      },
      {
        label: "Pending Dues",
        value: unpaidBillsData && partialBillsData
          ? formatCurrency(pendingDues)
          : "—",
        note: "Outstanding invoice amount",
        icon: IndianRupee,
        tone: "pink"
      }
    ];

    setStats(values);

    const recentItems = [];

    (patientsData?.patients || []).forEach((patient) => {
      recentItems.push({
        id: `patient-${patient._id}`,
        title: "New patient registered",
        description: getPatientName(patient),
        date: patient.createdAt,
        icon: Users,
        link: `/patients/${patient._id}`,
        type: "Patient"
      });
    });

    (appointmentsData?.appointments || []).forEach((appointment) => {
      recentItems.push({
        id: `appointment-${appointment._id}`,
        title: "Appointment record",
        description: getPatientName(appointment.patient),
        date: appointment.createdAt || appointment.appointmentDate,
        icon: CalendarDays,
        link: `/appointments/${appointment._id}`,
        type: "Appointment"
      });
    });

    (admissionsData?.admissions || []).forEach((admission) => {
      recentItems.push({
        id: `admission-${admission._id}`,
        title: "Admission record",
        description: getPatientName(admission.patient),
        date: admission.createdAt || admission.admissionDate,
        icon: Activity,
        link: `/admissions/${admission._id}`,
        type: "Admission"
      });
    });

    (dischargesData?.discharges || []).forEach((discharge) => {
      recentItems.push({
        id: `discharge-${discharge._id}`,
        title: "Discharge completed",
        description: getPatientName(discharge.patient),
        date: discharge.createdAt || discharge.dischargeDate,
        icon: CheckCircle2,
        link: `/discharges/${discharge._id}`,
        type: "Discharge"
      });
    });

    const sortedActivities = recentItems
      .filter((item) => item.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);

    setActivities(sortedActivities);

    const failedCount = results.filter(
      (result) => result.status === "rejected"
    ).length;

    if (failedCount > 0) {
      setError(
        `${failedCount} dashboard data request(s) could not be loaded. Some figures may be unavailable.`
      );
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="dashboard-page">
      <section className="welcome-section">
        <div>
          <div className="section-kicker">
            <span className="kicker-dot" />
            MEDICORE HOSPITAL MANAGEMENT
          </div>

          <h1>
            Welcome back, <span>{firstName}</span>
          </h1>

          <p>Here is what's happening in your hospital today.</p>
        </div>

        <div className="dashboard-header-actions">
          <div className="date-card">
            <CalendarDays size={16} />
            <span>{dateLabel}</span>
          </div>

          <button
  type="button"
  className="dashboard-refresh-btn"
  onClick={() => loadDashboard(true)}
  disabled={loading || refreshing}
>
  {refreshing ? (
    <LoadingSpinner label="" size="small" />
  ) : (
    <RefreshCw size={15} />
  )}
  {refreshing ? "Refreshing..." : "Refresh"}
</button>
        </div>
      </section>

      <section className="dashboard-notice">
        <div className="notice-icon">
          <Activity size={21} />
        </div>

        <div>
          <strong>Hospital overview</strong>
          <p>
            Monitor patient activity, appointments, admissions, bed
            availability and billing from one place.
          </p>
        </div>
      </section>

      {error && (
        <div className="dashboard-error">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      <section className="dashboard-stats-section">
        <div className="section-title-row">
          <div>
            <h2>Hospital Overview</h2>
            <p>Live statistics from your MediCore records</p>
          </div>

          <span className="preview-label">
            <span className="kicker-dot" />
            LIVE DATA
          </span>
        </div>

        <div className="stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <div className={`stat-icon ${stat.tone}`}>
                    <Icon size={20} />
                  </div>

                  <ArrowUpRight size={17} className="stat-arrow" />
                </div>

                <p className="stat-label">{stat.label}</p>

                <h3 className={loading ? "stat-loading" : ""}>
                  {loading ? (
                    <LoadingSpinner label="" size="small" />
                  ) : (
                    stat.value
                  )}
                </h3>

                <span className="stat-note">{stat.note}</span>
              </article>
            );
          })}
        </div>
      </section>

      <section className="dashboard-lower-grid">
        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Common hospital operations</p>
            </div>
            <Plus size={19} />
          </div>

          <div className="quick-actions">
            <Link to="/patients/add" className="quick-action">
              <span className="quick-icon"><Users size={18} /></span>
              <span>
                <strong>Register Patient</strong>
                <small>Add a new patient record</small>
              </span>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/appointments/add" className="quick-action">
              <span className="quick-icon"><CalendarDays size={18} /></span>
              <span>
                <strong>Book Appointment</strong>
                <small>Schedule a doctor visit</small>
              </span>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/admissions/add" className="quick-action">
              <span className="quick-icon"><BedDouble size={18} /></span>
              <span>
                <strong>New Admission</strong>
                <small>Admit a patient to a ward</small>
              </span>
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/billing/add" className="quick-action">
              <span className="quick-icon"><Wallet size={18} /></span>
              <span>
                <strong>Create Invoice</strong>
                <small>Generate a patient bill</small>
              </span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest updates across hospital records</p>
            </div>
            <Clock3 size={19} />
          </div>

          {loading ? (
            <div className="activity-loading">
              <RefreshCw size={20} className="refresh-spinning" />
              <span>Loading recent activity...</span>
            </div>
          ) : activities.length > 0 ? (
            <div className="activity-list">
              {activities.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    to={item.link}
                    className="activity-item"
                    key={item.id}
                  >
                    <span className="activity-icon">
                      <Icon size={17} />
                    </span>

                    <span className="activity-content">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                      <small className="activity-date">
                        {item.type} · {formatActivityDate(item.date)}
                      </small>
                    </span>

                    <ArrowUpRight size={15} className="activity-arrow" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-activity">
              <div className="empty-activity-icon">
                <ClipboardList size={22} />
              </div>
              <strong>No recent activity</strong>
              <p>
                New patient, appointment, admission and discharge records
                will appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
