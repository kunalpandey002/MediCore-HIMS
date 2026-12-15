import { Activity, ShieldCheck, Mail, Code2 } from "lucide-react";
import "../../styles/footer.css";

export default function Footer() {
  return (
    <footer className="medicore-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Activity size={20} />
          <span>MediCore HIMS</span>
        </div>

        <div className="footer-contact">
          <a href="mailto:kunal3006b@gmail.com">
            <Mail size={16} />
            <span>kunal3006b@gmail.com</span>
          </a>

          <a
            href="https://github.com/kunalpandit0620056b-rgb/MediCore-HIMS"
            target="_blank"
            rel="noopener noreferrer"
          >
           <Code2 size={16} />
            <span>GitHub Repository</span>
          </a>
        </div>

        <div className="footer-security">
          <ShieldCheck size={16} />
          <span>Secure Healthcare Management</span>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} MediCore HIMS. All rights reserved.
        </span>
        <span>Designed & Developed with Xero's by Kunal</span>
      </div>
    </footer>
  );
}
