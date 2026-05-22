import "./Register.css";

function Register() {
  return (
    <main className="auth-page">
      <form className="auth-form">
        <h1>Register</h1>
        <input type="text" placeholder="Name" />
        <input type="email" placeholder="Email" />
        <input type="password" placeholder="Password" />
        <button type="submit">Create account</button>
      </form>
    </main>
  );
}

export default Register;
