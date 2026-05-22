import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar">
      <Link className="navbar__brand" to="/">
        <img className="navbar__logo" src="/iu-logo.jpg" alt="IU logo" />
        <span>IU STORE</span>
      </Link>
      <nav className="navbar__links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/checkout">Checkout</NavLink>
        <NavLink to="/login">Login</NavLink>
        <NavLink to="/register">Register</NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
