import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import "./ProductCard.css";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} />
      <div className="product-card__body">
        <h3>{product.name}</h3>
        {product.productCode && <span>{product.productCode}</span>}
        <p>{product.description}</p>
        <strong>${product.price}</strong>
        <div className="product-card__actions">
          <Link to={`/products/${product.id}`}>View details</Link>
          <button type="button" onClick={() => addToCart(product)}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
