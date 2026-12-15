
import { useCallback, useEffect, useState } from "react";

import {
  UserRound,
  ShieldCheck,
  LockKeyhole,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Mail,
  User,
  Eye,
  EyeOff
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/settings.css";

// Reusable message component - outside Settings
function SettingsMessage({ message }) {
  if (!message) return null;

  return (
    <div className={`settings-message ${message.type}`}>
      {message.type === "success" ? (
        <CheckCircle2 size={17} />
      ) : (
        <AlertCircle size={17} />
      )}

      <span>{message.text}</span>
    </div>
  );
}

// Reusable password input - outside Settings
function PasswordInput({
  label,
  name,
  value,
  field,
  placeholder,
  visible,
  onChange,
  onToggle
}) {
  return (
    <div className="settings-field">
      <label htmlFor={name}>{label}</label>

      <div className="settings-password-wrap">
        <input
          id={name}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
          required
        />

        <button
          type="button"
          className="settings-password-toggle"
          onClick={() => onToggle(field)}
          aria-label={`Toggle ${label}`}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>
      </div>
    </div>
  );
}

export default function Settings() {
  const { user, refreshUser } = useAuth();

  // Profile state
  const [profile, setProfile] = useState({
    name: "",
    email: ""
  });

  // Password state
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  // Password visibility
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Loading states
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Messages
  const [profileMessage, setProfileMessage] = useState(null);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Account information
  const [account, setAccount] = useState(null);

  // Load profile
  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await api.get("/auth/me");
      const currentUser = response.data.user;

      setProfile({
        name: currentUser.name || "",
        email: currentUser.email || ""
      });

      setAccount(currentUser);
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
        "Unable to load account profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Profile input handler
  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));

    setProfileMessage(null);
  };

  // Update profile
  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setProfileMessage(null);

    const cleanName = profile.name.trim();
    const cleanEmail = profile.email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      setProfileMessage({
        type: "error",
        text: "Name must contain 2 to 60 characters."
      });
      return;
    }

    if (!cleanEmail) {
      setProfileMessage({
        type: "error",
        text: "Email address is required."
      });
      return;
    }

    setProfileLoading(true);

    try {
      const response = await api.put("/auth/profile", {
        name: cleanName,
        email: cleanEmail
      });

      const updatedUser = response.data.user;

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email
      });

      setAccount((previous) => ({
        ...previous,
        ...updatedUser
      }));

      await refreshUser();

      setProfileMessage({
        type: "success",
        text: response.data.message ||
          "Profile updated successfully."
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text: error.response?.data?.message ||
          "Unable to update profile."
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // Password input handler
  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value
    }));

    setPasswordMessage(null);
  };

  // Toggle password visibility
  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field]
    }));
  };

  // Change password
  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    setPasswordMessage(null);

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields."
      });
      return;
    }

    if (password.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 8 characters."
      });
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match."
      });
      return;
    }

    if (password.currentPassword === password.newPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password must be different from current password."
      });
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await api.put(
        "/auth/change-password",
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
          confirmPassword: password.confirmPassword
        }
      );

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setShowPasswords({
        current: false,
        new: false,
        confirm: false
      });

      setPasswordMessage({
        type: "success",
        text: response.data.message ||
          "Password changed successfully."
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text: error.response?.data?.message ||
          "Unable to change password."
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Format dates
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Loading screen
  if (loading) {
    return (
      <div className="settings-loading">
        <RefreshCw size={20} className="settings-spin" />
        Loading account settings...
      </div>
    );
  }

  // Profile loading error
  if (loadError) {
    return (
      <div className="settings-page">
        <div className="settings-header">
          <div>
            <div className="section-kicker">
              <span className="kicker-dot" />
              MEDICORE / ACCOUNT CONTROL
            </div>

            <h1>Settings</h1>
            <p>Manage your personal information and account security.</p>
          </div>
        </div>

        <SettingsMessage
          message={{
            type: "error",
            text: loadError
          }}
        />

        <button
          type="button"
          className="settings-primary-btn"
          onClick={loadProfile}
        >
          <RefreshCw size={17} />
          Retry Loading
        </button>
      </div>
    );
  }

  return (
    <div className="settings-page">

      {/* Page Header */}
      <div className="settings-header">
        <div>
          <div className="section-kicker">
            <span className="kicker-dot" />
            MEDICORE / ACCOUNT CONTROL
          </div>

          <h1>Settings</h1>

          <p>
            Manage your personal information and account security.
          </p>
        </div>

        <div className="settings-header-icon">
          <ShieldCheck size={25} />
        </div>
      </div>

      {/* Profile Overview */}
      <div className="settings-overview">
        <div className="settings-profile-avatar">
          {(profile.name || user?.name || "U")
            .charAt(0)
            .toUpperCase()}
        </div>

        <div className="settings-overview-info">
          <h2>
            {profile.name || user?.name || "Hospital User"}
          </h2>

          <p>{profile.email || user?.email}</p>

          <span className="settings-role">
            <ShieldCheck size={13} />
            {account?.role || user?.role || "Staff"}
          </span>
        </div>

        <div className="settings-account-status">
          <span className="settings-status-dot" />
          {account?.isActive ? "Active Account" : "Inactive Account"}
        </div>
      </div>

      {/* Settings Cards */}
      <div className="settings-grid">

        {/* Personal Information */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon profile-icon">
              <UserRound size={20} />
            </div>

            <div>
              <h2>Personal Information</h2>
              <p>Update your account details.</p>
            </div>
          </div>

          <SettingsMessage message={profileMessage} />

          <form onSubmit={handleProfileSubmit}>
            <div className="settings-field">
              <label htmlFor="settings-name">
                Full Name
              </label>

              <div className="settings-input-wrap">
                <User size={17} />

                <input
                  id="settings-name"
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="settings-email">
                Email Address
              </label>

              <div className="settings-input-wrap">
                <Mail size={17} />

                <input
                  id="settings-email"
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="settings-field">
              <label>Account Role</label>

              <div className="settings-readonly">
                <ShieldCheck size={17} />

                <span>
                  {account?.role || user?.role || "Staff"}
                </span>

                <small>Managed by administrator</small>
              </div>
            </div>

            <button
              type="submit"
              className="settings-primary-btn"
              disabled={profileLoading}
            >
              {profileLoading ? (
                <RefreshCw
                  size={17}
                  className="settings-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {profileLoading ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        {/* Account Security */}
        <section className="settings-card">
          <div className="settings-card-heading">
            <div className="settings-card-icon security-icon">
              <LockKeyhole size={20} />
            </div>

            <div>
              <h2>Account Security</h2>
              <p>Change your account password.</p>
            </div>
          </div>

          <SettingsMessage message={passwordMessage} />

          <form onSubmit={handlePasswordSubmit}>
            <PasswordInput
              label="Current Password"
              name="currentPassword"
              value={password.currentPassword}
              field="current"
              placeholder="Enter current password"
              visible={showPasswords.current}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />

            <PasswordInput
              label="New Password"
              name="newPassword"
              value={password.newPassword}
              field="new"
              placeholder="Minimum 8 characters"
              visible={showPasswords.new}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />

            <PasswordInput
              label="Confirm New Password"
              name="confirmPassword"
              value={password.confirmPassword}
              field="confirm"
              placeholder="Re-enter new password"
              visible={showPasswords.confirm}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />

            <div className="settings-security-note">
              <ShieldCheck size={16} />
              Your password is securely hashed before storage.
            </div>

            <button
              type="submit"
              className="settings-primary-btn security-btn"
              disabled={passwordLoading}
            >
              {passwordLoading ? (
                <RefreshCw
                  size={17}
                  className="settings-spin"
                />
              ) : (
                <LockKeyhole size={17} />
              )}

              {passwordLoading ? "Updating..." : "Change Password"}
            </button>
          </form>
        </section>
      </div>

      {/* Account Information */}
      <section className="settings-card settings-account-card">
        <div className="settings-card-heading">
          <div className="settings-card-icon account-icon">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2>Account Information</h2>
            <p>System-generated account details.</p>
          </div>
        </div>

        <div className="settings-account-details">
          <div>
            <span>Account Created</span>
            <strong>
              {formatDate(account?.createdAt)}
            </strong>
          </div>

          <div>
            <span>Last Login</span>
            <strong>
              {formatDate(account?.lastLogin)}
            </strong>
          </div>

          <div>
            <span>Account Status</span>

            <strong className="settings-active-text">
              {account?.isActive ? "Active" : "Inactive"}
            </strong>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="settings-footer">
        <ShieldCheck size={16} />
        MediCore HIMS · Secure Account Management developed by Kunal Pandey
      </div>
    </div>
  );
}
