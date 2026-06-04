import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { createOrder } from "../../services/orderService";
import "./Checkout.css";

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

function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { checkoutItems, removeCartItems } = useCart();
  const [details, setDetails] = useState({
    address: user?.address || "",
    city: user?.city || "",
    email: user?.email || "",
    mobile: user?.mobile || "",
    name: user?.name || "",
    paymentMethod: "COD",
    province: user?.province || "",
  });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (checkoutItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const total = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function handleChange(event) {
    setDetails((currentDetails) => ({
      ...currentDetails,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("");
    setIsSubmitting(true);

    try {
      await createOrder({
        customer: {
          address: details.address,
          city: details.city,
          email: details.email,
          mobile: details.mobile,
          name: details.name,
          province: details.province,
        },
        items: checkoutItems.map((item) => ({
          colorName: item.colorName,
          price: item.price,
          product: item.name,
          productId: item.id,
          quantity: item.quantity,
          ukSize: item.ukSize,
        })),
        paymentMethod: details.paymentMethod,
        total,
        user: user.id,
      });

      removeCartItems(checkoutItems.map((item) => item.cartItemKey));
      navigate("/products", { replace: true });
    } catch (error) {
      setStatus(error.message || "Order could not be placed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="checkout">
      <section className="checkout__header">
        <div>
          <h1>Checkout</h1>
          <p>Confirm your delivery details and payment method.</p>
        </div>
        <Link to="/cart">Back to Cart</Link>
      </section>

      <section className="checkout__summary">
        <h2>Selected Items</h2>
        <ul>
          {checkoutItems.map((item) => (
            <li key={item.cartItemKey}>
              <span>
                {item.name} ({item.colorName}, {item.ukSize}) x {item.quantity}
              </span>
              <strong>LKR {(item.price * item.quantity).toFixed(2)}</strong>
            </li>
          ))}
        </ul>
        <div className="checkout__total">
          <span>Total</span>
          <strong>LKR {total.toFixed(2)}</strong>
        </div>
      </section>

      <form className="checkout__form" onSubmit={handleSubmit}>
        <h2>Delivery Details</h2>
        <div className="checkout__grid">
          <label>
            Name
            <input name="name" onChange={handleChange} required type="text" value={details.name} />
          </label>
          <label>
            Email
            <input name="email" onChange={handleChange} required type="email" value={details.email} />
          </label>
          <label>
            Mobile Number
            <input name="mobile" onChange={handleChange} required type="tel" value={details.mobile} />
          </label>
          <label>
            Province
            <select name="province" onChange={handleChange} required value={details.province}>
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
            <input name="city" onChange={handleChange} required type="text" value={details.city} />
          </label>
          <label className="checkout__address">
            Address
            <textarea name="address" onChange={handleChange} required rows="3" value={details.address} />
          </label>
        </div>

        <fieldset className="checkout__payment">
          <legend>Payment Method</legend>
          <label>
            <input
              checked={details.paymentMethod === "card"}
              name="paymentMethod"
              onChange={handleChange}
              type="radio"
              value="card"
            />
            Card
          </label>
          <label>
            <input
              checked={details.paymentMethod === "COD"}
              name="paymentMethod"
              onChange={handleChange}
              type="radio"
              value="COD"
            />
            Cash on Delivery
          </label>
        </fieldset>

        {status && <p className="checkout__status">{status}</p>}
        <button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </main>
  );
}

export default Checkout;
