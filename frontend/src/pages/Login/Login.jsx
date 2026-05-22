import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { login } from "../../services/authService";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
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
        <Link className="auth-form__link" to="/forgot-password">
          Forgot your password?
        </Link>
        {status && <p className="auth-form__status">{status}</p>}
      </form>
    </main>
  );
}

export default Login;
