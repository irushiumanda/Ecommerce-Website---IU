import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { register } from "../../services/authService";
import "./Register.css";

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

function Register() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({
    address: "",
    city: "",
    email: "",
    mobile: "",
    name: "",
    password: "",
    province: "",
  });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await register(form);
      setUser(response.user);
      setStatus(`Account created for ${response.user.name}`);
      setTimeout(() => navigate("/profile"), 1200);
    } catch (error) {
      setStatus(error.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Register</h1>
        <input
          name="name"
          onChange={handleChange}
          placeholder="Name"
          required
          type="text"
          value={form.name}
        />
        <input
          name="email"
          onChange={handleChange}
          placeholder="Email"
          required
          type="email"
          value={form.email}
        />
        <input
          name="mobile"
          onChange={handleChange}
          placeholder="Mobile number"
          required
          type="tel"
          value={form.mobile}
        />
        <textarea
          name="address"
          onChange={handleChange}
          placeholder="Address"
          required
          rows="3"
          value={form.address}
        />
        <select name="province" onChange={handleChange} required value={form.province}>
          <option value="">Province</option>
          {PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
        <input
          name="city"
          onChange={handleChange}
          placeholder="City"
          required
          type="text"
          value={form.city}
        />
        <input
          name="password"
          onChange={handleChange}
          placeholder="Create new password"
          required
          type="password"
          value={form.password}
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create account"}
        </button>
        {status && <p className="auth-form__status">{status}</p>}
      </form>
    </main>
  );
}

export default Register;
