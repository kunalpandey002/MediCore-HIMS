
import "../../styles/loading-spinner.css";

export default function LoadingSpinner({
  label = "Loading...",
  size = "medium",
  className = ""
}) {
  return (
    <div
      className={`medicore-spinner ${className}`}
      role="status"
      aria-live="polite"
    >
      <span className={`spinner-ring spinner-${size}`} />
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
}
