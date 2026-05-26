import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { cartItems } = useCart();
  const isAdmin = user?.role === "admin";
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link className="navbar__brand" to="/">
        <img className="navbar__logo" src="/iu-logo.jpg" alt="IU logo" />
        <span>IU STORE</span>
      </Link>
      <nav className="navbar__links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        {!isAdmin && (
          <NavLink className="navbar__cart" to="/checkout">
            Cart
            {cartCount > 0 && <span>{cartCount}</span>}
          </NavLink>
        )}
        {user ? (
          <>
            {isAdmin ? (
              <NavLink to="/admin">Admin Panel</NavLink>
            ) : (
              <NavLink to="/profile">Profile</NavLink>
            )}
            <button className="navbar__logout" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
