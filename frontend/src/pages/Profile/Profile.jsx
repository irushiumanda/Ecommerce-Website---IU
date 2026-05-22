import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { changePassword, updateProfile } from "../../services/authService";
import "./Profile.css";

const PROVINCES = [
  "Western",
  "Central",
  "Southern",
  "Eastern",
  "Northern",
  "North Western",
  "North Central",
  "Sabaragamuwa",
  "Uva",
];

function Profile() {
  const { setUser, user } = useAuth();
  const [profile, setProfile] = useState({
    address: user?.address || "",
    city: user?.city || "",
    mobile: user?.mobile || "",
    name: user?.name || "",
    profileImage: user?.profileImage || "",
    province: user?.province || "",
  });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [profileStatus, setProfileStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  function handleProfileChange(event) {
    setProfile((currentProfile) => ({
      ...currentProfile,
      [event.target.name]: event.target.value,
    }));
  }

  function handlePasswordChange(event) {
    setPasswords((currentPasswords) => ({
      ...currentPasswords,
      [event.target.name]: event.target.value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfile((currentProfile) => ({
        ...currentProfile,
        profileImage: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  }

  function handleImageRemove() {
    setProfile((currentProfile) => ({
      ...currentProfile,
      profileImage: "",
    }));
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileStatus("");

    try {
      const response = await updateProfile(user.id, profile);
      setUser(response.user);
      setProfileStatus("Profile updated successfully");
    } catch (error) {
      setProfileStatus(error.message || "Profile update failed");
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordStatus("");

    try {
      const response = await changePassword(user.id, passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      setPasswordStatus(response.message);
    } catch (error) {
      setPasswordStatus(error.message || "Password change failed");
    }
  }

  return (
    <main className="profile-page">
      <section className="profile-page__header">
        <div className="profile-page__avatar">
          {profile.profileImage ? (
            <img src={profile.profileImage} alt={profile.name} />
          ) : (
            <span>{profile.name[0]}</span>
          )}
        </div>
        <div>
          <h1>Profile</h1>
          <p>{user.email}</p>
        </div>
      </section>

      <form className="profile-form" onSubmit={handleProfileSubmit}>
        <h2>Account Details</h2>
        <label>
          Name
          <input name="name" onChange={handleProfileChange} required type="text" value={profile.name} />
        </label>
        <label>
          Mobile Number
          <input name="mobile" onChange={handleProfileChange} type="tel" value={profile.mobile} />
        </label>
        <label>
          Address
          <textarea name="address" onChange={handleProfileChange} rows="3" value={profile.address} />
        </label>
        <label>
          Province
          <select name="province" onChange={handleProfileChange} value={profile.province}>
            <option value="">Province</option>
            {PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
        <label>
          City
          <input name="city" onChange={handleProfileChange} type="text" value={profile.city} />
        </label>
        <label>
          Profile Image
          <input accept="image/*" onChange={handleImageChange} type="file" />
        </label>
        {profile.profileImage && (
          <button className="profile-form__secondary" onClick={handleImageRemove} type="button">
            Remove Profile Image
          </button>
        )}
        <button type="submit">Save Profile</button>
        {profileStatus && <p className="profile-form__status">{profileStatus}</p>}
      </form>

      <form className="profile-form" onSubmit={handlePasswordSubmit}>
        <h2>Change Password</h2>
        <label>
          Current Password
          <input
            name="currentPassword"
            onChange={handlePasswordChange}
            required
            type="password"
            value={passwords.currentPassword}
          />
        </label>
        <label>
          New Password
          <input
            name="newPassword"
            onChange={handlePasswordChange}
            required
            type="password"
            value={passwords.newPassword}
          />
        </label>
        <button type="submit">Change Password</button>
        {passwordStatus && <p className="profile-form__status">{passwordStatus}</p>}
      </form>
    </main>
  );
}

export default Profile;
