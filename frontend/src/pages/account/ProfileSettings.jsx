
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaUserEdit,
  FaLock,
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaShieldAlt,
  FaCheckCircle
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import "./ProfileSettings.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/customers";

function ProfileSettings() {
  const { customer, token, logout, updateCustomer } = useAuth();

  const [profile, setProfile] = useState({
    fullName: customer?.fullName || "",
    email: customer?.email || "",
    phone: customer?.phone || ""
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: ""
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const role = customer?.role || "customer";
  const isAdmin = role === "admin";

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage("");
    setProfileError(false);
    setProfileLoading(true);

    try {
      const response = await fetch(`${API_URL}/me/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profile)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      updateCustomer(data.customer);

      setProfile({
        fullName: data.customer.fullName || "",
        email: data.customer.email || "",
        phone: data.customer.phone || ""
      });

      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileError(true);
      setProfileMessage(error.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError(false);
    setPasswordLoading(true);

    try {
      const response = await fetch(`${API_URL}/me/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(passwords)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password change failed");
      }

      setPasswordMessage(
        "Password changed successfully. Please log in again."
      );

      setPasswords({
        currentPassword: "",
        newPassword: ""
      });

      setTimeout(() => {
        logout();
      }, 1500);
    } catch (error) {
      setPasswordError(true);
      setPasswordMessage(error.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <main className="profile-settings-page">

      <div className="profile-settings-header">
        <Link to="/account" className="profile-back-link">
          <FaArrowLeft />
          Back to Account
        </Link>

        <h1>Account Settings</h1>
        <p>Manage your profile, personal information and security.</p>
      </div>

      <section className="profile-overview">
        <div className="profile-avatar">
          {profile.fullName?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="profile-overview-info">
          <h2>{profile.fullName || "Your Name"}</h2>
          <p>{profile.email}</p>

          <span className={`profile-role ${isAdmin ? "admin-role" : ""}`}>
            <FaShieldAlt />
            {isAdmin ? "Administrator Account" : "Customer Account"}
          </span>
        </div>

        <div className="profile-verified">
          <FaCheckCircle />
          Account
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-title">
          <FaUserEdit />
          <div>
            <h2>Personal Information</h2>
            <p>Update your account details.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>

          <label>
            <FaUser /> Full Name
          </label>
          <input
            type="text"
            name="fullName"
            value={profile.fullName}
            onChange={handleProfileChange}
            placeholder="Enter your full name"
            required
          />

          <label>
            <FaEnvelope /> Email Address
          </label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleProfileChange}
            placeholder="Enter your email address"
            required
          />

          <label>
            <FaPhone /> Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={profile.phone}
            onChange={handleProfileChange}
            placeholder="Enter your phone number"
          />

          {profileMessage && (
            <p className={`settings-message ${profileError ? "error" : ""}`}>
              {profileMessage}
            </p>
          )}

          <button type="submit" disabled={profileLoading}>
            {profileLoading ? "Saving..." : "Save Profile Changes"}
          </button>
        </form>
      </section>

      <section className="settings-card">
        <div className="settings-card-title">
          <FaLock />
          <div>
            <h2>Change Password</h2>
            <p>Keep your account secure with a strong password.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>

          <label>Current Password</label>
          <input
            type="password"
            name="currentPassword"
            value={passwords.currentPassword}
            onChange={handlePasswordChange}
            placeholder="Enter current password"
            required
          />

          <label>New Password</label>
          <input
            type="password"
            name="newPassword"
            value={passwords.newPassword}
            onChange={handlePasswordChange}
            placeholder="Enter new password (minimum 8 characters)"
            minLength={8}
            required
          />

          {passwordMessage && (
            <p className={`settings-message ${passwordError ? "error" : ""}`}>
              {passwordMessage}
            </p>
          )}

          <button type="submit" disabled={passwordLoading}>
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>

    </main>
  );
}

export default ProfileSettings;
