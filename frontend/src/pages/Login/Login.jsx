import "./Login.css";

function Login() {
  return (
    <main className="auth-page">
      <form className="auth-form">
        <h1>Login</h1>
        <input type="email" placeholder="Email" />
        <input type="password" placeholder="Password" />
        <button type="submit">Login</button>
      </form>
    </main>
  );
}

export default Login;
