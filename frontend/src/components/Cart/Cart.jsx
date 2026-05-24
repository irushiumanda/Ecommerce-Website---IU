import { useCart } from "../../context/CartContext";
import "./Cart.css";

function Cart() {
  const { cartItems, decreaseCartItem, getAvailableStock, increaseCartItem, removeFromCart } = useCart();
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="cart">
      <h2>Cart</h2>
      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart__list">
            {cartItems.map((item) => {
              const availableStock = getAvailableStock(item, item.colorName, item.ukSize);
              const isOutOfStock = availableStock <= 0;

              return (
                <li key={item.cartItemKey}>
                  <div>
                    <span>
                      {item.name} ({item.colorName}, {item.ukSize}) x {item.quantity}
                    </span>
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
          <strong>Total: LKR {total.toFixed(2)}</strong>
        </>
      )}
    </section>
  );
}

export default Cart;
