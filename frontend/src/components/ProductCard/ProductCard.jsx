import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const productTitle = product.productCode
    ? `${product.name} (${product.productCode})`
    : product.name;

  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} />
      <div className="product-card__body">
        <h3>{productTitle}</h3>
        <p>{product.description}</p>
        <strong>LKR {Number(product.price).toFixed(2)}</strong>
        <div className="product-card__actions">
          <Link to={`/products/${product.id}`}>View details</Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
