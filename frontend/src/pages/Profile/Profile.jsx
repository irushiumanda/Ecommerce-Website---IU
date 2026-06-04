import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { changePassword, updateProfile } from "../../services/authService";
import { cancelOrder, getOrders } from "../../services/orderService";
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
  const [orders, setOrders] = useState([]);
  const [ordersStatus, setOrdersStatus] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");

  useEffect(() => {
    if (user?.id && user.role !== "admin") {
      loadOrders();
    }
  }, [user?.id, user?.role]);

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

  async function loadOrders() {
    setOrdersStatus("");

    try {
      const response = await getOrders(user.id);
      setOrders(response);
    } catch (error) {
      setOrdersStatus(error.message || "Purchases could not be loaded");
    }
  }

  async function handleCancelOrder(orderId) {
    setOrdersStatus("");
    setCancellingOrderId(orderId);

    try {
      const updatedOrder = await cancelOrder(orderId, user.id);
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          (order._id || order.id) === orderId ? updatedOrder : order
        )
      );
    } catch (error) {
      setOrdersStatus(error.message || "Order could not be cancelled");
    } finally {
      setCancellingOrderId("");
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

      <section className="profile-orders">
        <h2>Purchased Items</h2>
        {ordersStatus && <p className="profile-form__status">{ordersStatus}</p>}
        {!ordersStatus && orders.length === 0 && (
          <p className="profile-form__status">No purchases yet.</p>
        )}
        <div className="profile-orders__list">
          {orders.map((order) => {
            const orderId = order._id || order.id;
            const canCancel = (order.status || "pending") === "pending";

            return (
              <article className="profile-orders__card" key={orderId}>
                <div className="profile-orders__card-header">
                  <div>
                    <h3>Order {String(orderId).slice(-8)}</h3>
                    <p>{order.createdAt ? new Date(order.createdAt).toLocaleString() : "New order"}</p>
                  </div>
                  <strong>{order.status || "pending"}</strong>
                </div>
                <ul>
                  {order.items?.map((item, index) => (
                    <li key={`${item.product}-${index}`}>
                      <span>
                        {item.product}
                        {item.colorName && ` (${item.colorName}, ${item.ukSize})`} x {item.quantity}
                      </span>
                      <strong>LKR {Number((item.price || 0) * (item.quantity || 0)).toFixed(2)}</strong>
                    </li>
                  ))}
                </ul>
                <div className="profile-orders__footer">
                  <strong>LKR {Number(order.total || 0).toFixed(2)}</strong>
                  {canCancel && (
                    <button
                      className="profile-form__secondary"
                      disabled={cancellingOrderId === orderId}
                      onClick={() => handleCancelOrder(orderId)}
                      type="button"
                    >
                      {cancellingOrderId === orderId ? "Cancelling..." : "Cancel Order"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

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
