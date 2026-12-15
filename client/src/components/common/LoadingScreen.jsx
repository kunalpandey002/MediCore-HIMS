
import { Activity, HeartPulse, ShieldCheck } from "lucide-react";
import "../../styles/loading-screen.css";

export default function LoadingScreen() {
  return (
    <div className="medicore-loader" role="status" aria-live="polite">
      <div className="loader-orbit orbit-one" />
      <div className="loader-orbit orbit-two" />

      <div className="loader-content">
        <div className="loader-logo">
          <HeartPulse size={36} strokeWidth={1.7} />
          <span className="loader-logo-pulse" />
        </div>

        <div className="loader-brand">
          <h1>MediCore</h1>
          <span>HOSPITAL MANAGEMENT SYSTEM</span>
        </div>

        <div className="loader-animation">
          <div className="loader-track">
            <div className="loader-progress" />
          </div>
        </div>

        <p className="loader-message">
          Preparing your workspace
          <span className="loader-dots">
            <i>.</i><i>.</i><i>.</i>
          </span>
        </p>

        <div className="loader-security">
          <ShieldCheck size={14} />
          <span>SECURE SESSION INITIALIZATION</span>
        </div>
      </div>

      <div className="loader-footer">
        <Activity size={14} />
        <span>MEDICORE HEALTHCARE TECHNOLOGY</span>
      </div>
    </div>
  );
}
