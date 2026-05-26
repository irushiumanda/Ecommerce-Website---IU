import { Link } from "react-router-dom";
import "./ProductCard.css";

function ProductCard({ product }) {
  const productTitle = product.productCode
    ? `${product.name} (${product.productCode})`
    : product.name;

  return (
    <Link className="product-card" to={`/products/${product.id}`}>
      <img src={product.image} alt={product.name} />
      <div className="product-card__body">
        <h3>{productTitle}</h3>
        <p>{product.description}</p>
        <strong>LKR {Number(product.price).toFixed(2)}</strong>
      </div>
    </Link>
  );
}

export default ProductCard;
