
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/auth.css";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import Footer from "../../components/common/Footer";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      navigate(
        user.role === "Admin" ? "/dashboard" : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <main className="auth-page">
        <section className="auth-brand">
          <div className="brand-logo">
            <Activity size={32} />
          </div>

          <h1>MediCore</h1>
          <p>Hospital Information Management System</p>

          <div className="brand-message">
            <h2>Smarter Healthcare Management.</h2>
            <p>
              One connected platform for patients, doctors,
              appointments and hospital operations.
            </p>
          </div>

          <span className="brand-footer">
            © {new Date().getFullYear()} MediCore HIMS
          </span>
        </section>

        <section className="auth-form-section">
          <div className="auth-card">
            <div className="mobile-brand">
              <Activity size={27} />
              <span>MediCore</span>
            </div>

            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p className="auth-subtitle">
              Enter your credentials to access your workspace.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="email">Email Address</label>

              <div className="auth-input">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label htmlFor="password">Password</label>

              <div className="auth-input">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <button
                className="login-button"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <LoadingSpinner
                    label="Signing in..."
                    size="small"
                    className="login-button-spinner"
                  />
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <p className="auth-security">
              <Lock size={14} />
              Secure access for authorized hospital staff
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
