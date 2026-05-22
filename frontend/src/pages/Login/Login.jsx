import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { forgotPassword, login } from "../../services/authService";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [resetForm, setResetForm] = useState({ email: "", newPassword: "" });
  const [resetStatus, setResetStatus] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  function handleChange(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  function handleResetChange(event) {
    setResetForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await login(form);
      setUser(response.user);
      setStatus(`Login successful. Welcome back, ${response.user.name}`);
      setTimeout(() => navigate(response.user.role === "admin" ? "/admin" : "/"), 1200);
    } catch (error) {
      setStatus(error.message || "User login failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetSubmit(event) {
    event.preventDefault();
    setIsResetting(true);
    setResetStatus("");

    try {
      const response = await forgotPassword(resetForm);
      setResetForm({ email: "", newPassword: "" });
      setResetStatus(response.message);
    } catch (error) {
      setResetStatus(error.message || "Password reset failed");
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Login</h1>
        <input
          name="email"
          onChange={handleChange}
          placeholder="Email"
          required
          type="email"
          value={form.email}
        />
        <input
          name="password"
          onChange={handleChange}
          placeholder="Password"
          required
          type="password"
          value={form.password}
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
        {status && <p className="auth-form__status">{status}</p>}
      </form>

      <form className="auth-form" onSubmit={handleResetSubmit}>
        <h2>Forgot Password</h2>
        <input
          name="email"
          onChange={handleResetChange}
          placeholder="Email"
          required
          type="email"
          value={resetForm.email}
        />
        <input
          name="newPassword"
          onChange={handleResetChange}
          placeholder="New password"
          required
          type="password"
          value={resetForm.newPassword}
        />
        <button type="submit" disabled={isResetting}>
          {isResetting ? "Resetting..." : "Reset Password"}
        </button>
        {resetStatus && <p className="auth-form__status">{resetStatus}</p>}
      </form>
    </main>
  );
}

export default Login;
