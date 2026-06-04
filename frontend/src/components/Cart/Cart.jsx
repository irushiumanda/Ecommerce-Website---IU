import { useCart } from "../../context/CartContext";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const {
    cartItems,
    decreaseCartItem,
    getAvailableStock,
    increaseCartItem,
    removeFromCart,
    setCheckoutItems,
  } = useCart();
  const [selectedItemKeys, setSelectedItemKeys] = useState([]);
  const selectedItems = cartItems.filter((item) => selectedItemKeys.includes(item.cartItemKey));
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    const cartKeys = new Set(cartItems.map((item) => item.cartItemKey));
    setSelectedItemKeys((keys) => keys.filter((key) => cartKeys.has(key)));
  }, [cartItems]);

  function handleSelectItem(cartItemKey) {
    setSelectedItemKeys((keys) =>
      keys.includes(cartItemKey)
        ? keys.filter((key) => key !== cartItemKey)
        : [...keys, cartItemKey]
    );
  }

  function handleCheckout() {
    setCheckoutItems(selectedItemKeys);
    navigate("/checkout");
  }

  return (
    <main className="cart">
      <div className="cart__header">
        <div>
          <h1>Cart</h1>
          <p>Select the items you want to checkout.</p>
        </div>
        <strong>Total: LKR {total.toFixed(2)}</strong>
      </div>
      {cartItems.length === 0 ? (
        <div className="cart__empty">
          <p>Your cart is empty.</p>
          <Link to="/products">Continue Shopping</Link>
        </div>
      ) : (
        <>
          <ul className="cart__list">
            {cartItems.map((item) => {
              const availableStock = getAvailableStock(item, item.colorName, item.ukSize);
              const isOutOfStock = availableStock <= 0;

              return (
                <li key={item.cartItemKey}>
                  <label className="cart__item-select">
                    <input
                      checked={selectedItemKeys.includes(item.cartItemKey)}
                      disabled={isOutOfStock}
                      onChange={() => handleSelectItem(item.cartItemKey)}
                      type="checkbox"
                    />
                  </label>
                  <div className="cart__item-details">
                    <span>
                      {item.name} ({item.colorName}, {item.ukSize}) x {item.quantity}
                    </span>
                    <strong>LKR {(item.price * item.quantity).toFixed(2)}</strong>
                    {isOutOfStock && <p>Out of stock</p>}
                  </div>
                  <div className="cart__actions">
                    <div className="cart__quantity">
                      <button
                        aria-label={`Decrease ${item.name} quantity`}
                        type="button"
                        onClick={() => decreaseCartItem(item.cartItemKey)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        aria-label={`Increase ${item.name} quantity`}
                        disabled={availableStock <= 0}
                        type="button"
                        onClick={() => increaseCartItem(item.cartItemKey)}
                      >
                        +
                      </button>
                    </div>
                    {isOutOfStock && <button type="button">Add to wishlist</button>}
                    <button type="button" onClick={() => removeFromCart(item.cartItemKey)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="cart__checkout">
            <div>
              <span>{selectedItems.length} selected</span>
              <strong>LKR {selectedTotal.toFixed(2)}</strong>
            </div>
            <button disabled={selectedItems.length === 0} type="button" onClick={handleCheckout}>
              Checkout
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default Cart;
