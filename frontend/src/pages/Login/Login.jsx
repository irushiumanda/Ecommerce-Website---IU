import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { googleLogin, login } from "../../services/authService";
import "./Login.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const googleButtonRef = useRef(null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  function completeLogin(user) {
    setUser(user);
    setStatus(`Login successful. Welcome back, ${user.name}`);
    setTimeout(() => navigate(user.role === "admin" ? "/admin" : "/"), 1200);
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleButtonRef.current) {
      return;
    }

    function handleGoogleCredential(response) {
      if (!response.credential) {
        setStatus("Google login failed. Please try again.");
        return;
      }

      setIsGoogleSubmitting(true);
      setStatus("");

      googleLogin(response.credential)
        .then((loginResponse) => {
          completeLogin(loginResponse.user);
        })
        .catch((error) => {
          setStatus(error.message || "Google login failed");
        })
        .finally(() => {
          setIsGoogleSubmitting(false);
        });
    }

    function renderGoogleButton() {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        return false;
      }

      window.google.accounts.id.initialize({
        callback: handleGoogleCredential,
        client_id: GOOGLE_CLIENT_ID,
      });

      googleButtonRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        shape: "rectangular",
        size: "large",
        text: "signin_with",
        theme: "outline",
        width: 380,
      });

      return true;
    }

    if (renderGoogleButton()) {
      return;
    }

    const intervalId = setInterval(() => {
      if (renderGoogleButton()) {
        clearInterval(intervalId);
      }
    }, 100);

    return () => clearInterval(intervalId);
  }, [navigate, setUser]);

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
      completeLogin(response.user);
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
        <div className="auth-form__divider">
          <span>or</span>
        </div>
        {GOOGLE_CLIENT_ID ? (
          <div
            aria-busy={isGoogleSubmitting}
            className="auth-form__google"
            ref={googleButtonRef}
          />
        ) : (
          <p className="auth-form__status">Google login needs a client ID.</p>
        )}
        <Link className="auth-form__link" to="/forgot-password">
          Forgot your password?
        </Link>
        {status && <p className="auth-form__status">{status}</p>}
      </form>
    </main>
  );
}

export default Login;
