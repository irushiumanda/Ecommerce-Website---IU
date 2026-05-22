import { useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import products from "../../data/products.json";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const product = products.find((item) => item.id === Number(id));

  if (!product) {
    return <main className="product-details">Product not found.</main>;
  }

  return (
    <main className="product-details">
      <img src={product.image} alt={product.name} />
      <section>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <strong>${product.price}</strong>
        <button type="button" onClick={() => addToCart(product)}>
          Add to cart
        </button>
      </section>
    </main>
  );
}

export default ProductDetails;
