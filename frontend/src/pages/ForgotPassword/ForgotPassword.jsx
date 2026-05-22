import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../../services/authService";
import "./ForgotPassword.css";

function ForgotPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", newPassword: "" });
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
      const response = await forgotPassword(form);
      setStatus(response.message || "Password reset successful");
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      setStatus(error.message || "Password reset failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Forgot Password</h1>
        <input
          name="email"
          onChange={handleChange}
          placeholder="Email"
          required
          type="email"
          value={form.email}
        />
        <input
          name="newPassword"
          onChange={handleChange}
          placeholder="New password"
          required
          type="password"
          value={form.newPassword}
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Resetting..." : "Reset Password"}
        </button>
        {status && <p className="auth-form__status">{status}</p>}
      </form>
    </main>
  );
}

export default ForgotPassword;
