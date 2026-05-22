import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} />
      <div className="product-card__body">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <strong>${product.price}</strong>
        <Link to={`/products/${product.id}`}>View details</Link>
      </div>
    </article>
  );
}

export default ProductCard;
