
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import "../../styles/discharge.css";

function DischargeDetails() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDischarge = async () => {
      try {
        const response = await api.get(`/discharges/${id}`);
        setRecord(response.data.discharge);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load discharge details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDischarge();
  }, [id]);

  if (loading) {
    return <div className="discharge-page">Loading discharge details...</div>;
  }

  if (error || !record) {
    return (
      <div className="discharge-page">
        <div className="discharge-error">{error || "Record not found."}</div>
        <Link to="/discharge" className="discharge-back-btn">
          Back to Discharges
        </Link>
      </div>
    );
  }

  const patientName = record.patient
    ? `${record.patient.firstName || ""} ${record.patient.lastName || ""}`.trim()
    : "N/A";

  const doctorName = record.doctor
    ? `Dr. ${record.doctor.firstName || ""} ${record.doctor.lastName || ""}`.trim()
    : "N/A";

  const admissionId =
    record.admission?.admissionId || "N/A";

  const Detail = ({ label, value }) => (
    <div className="discharge-detail-item">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );

  return (
    <div className="discharge-page discharge-details-page">
      <div className="discharge-header">
        <div>
          <span className="discharge-eyebrow">PATIENT CARE</span>
          <h1>Discharge Summary</h1>
          <p>Complete patient discharge record and summary.</p>
        </div>

        <Link to="/discharge" className="discharge-back-btn">
          Back to Discharges
        </Link>
      </div>

      <section className="discharge-form-card">
        <div className="discharge-section-title">
          <h2>Discharge Information</h2>
          <p>Discharge ID: {record.dischargeId}</p>
        </div>

        <div className="discharge-details-grid">
          <Detail label="Patient Name" value={patientName} />
          <Detail label="UHID" value={record.patient?.uhid} />
          <Detail label="Admission ID" value={admissionId} />
          <Detail label="Doctor" value={doctorName} />
          <Detail
            label="Discharge Date"
            value={record.dischargeDate
              ? new Date(record.dischargeDate).toLocaleDateString("en-IN")
              : "N/A"}
          />
          <Detail label="Diagnosis" value={record.diagnosis} />
        </div>
      </section>

      <section className="discharge-form-card">
        <div className="discharge-section-title">
          <h2>Clinical Summary</h2>
          <p>Information recorded during the discharge process.</p>
        </div>

        <div className="discharge-summary-block">
          <span>Treatment Summary</span>
          <p>{record.treatmentSummary || "Not provided"}</p>
        </div>

        <div className="discharge-summary-block">
          <span>Medications</span>
          <p>{record.medications || "Not provided"}</p>
        </div>

        <div className="discharge-summary-block">
          <span>Condition at Discharge</span>
          <p>{record.conditionAtDischarge || "Not provided"}</p>
        </div>

        <div className="discharge-summary-block">
          <span>Follow-up Instructions</span>
          <p>{record.followUpInstructions || "Not provided"}</p>
        </div>

        <div className="discharge-summary-block">
          <span>Additional Notes</span>
          <p>{record.notes || "Not provided"}</p>
        </div>
      </section>

      <div className="discharge-details-footer">
        <span>Discharge record: {record.dischargeId}</span>
       <button
  type="button"
  className="discharge-print-btn"
  onClick={() => window.print()}
>
  <span className="print-icon">⎙</span>
  Print Summary
</button>
      </div>
    </div>
  );
}

export default DischargeDetails;
