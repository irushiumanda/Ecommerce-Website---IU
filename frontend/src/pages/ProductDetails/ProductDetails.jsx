import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import fallbackProducts from "../../data/products.json";
import { getProducts } from "../../services/productService";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [products, setProducts] = useState(fallbackProducts);
  const [isLoading, setIsLoading] = useState(true);
  const product = products.find((item) => String(item.id) === String(id));

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await getProducts();
        setProducts(response.length ? response : fallbackProducts);
      } catch {
        setProducts(fallbackProducts);
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (isLoading) {
    return <main className="product-details">Loading product...</main>;
  }

  if (!product) {
    return <main className="product-details">Product not found.</main>;
  }

  return (
    <main className="product-details">
      <img src={product.image} alt={product.name} />
      <section>
        <h1>{product.name}</h1>
        {product.productCode && <p>Code: {product.productCode}</p>}
        <p>{product.description}</p>
        <strong>${product.price}</strong>
        {product.status && <p>Status: {product.status}</p>}
        {product.colors?.length > 0 && (
          <ul>
            {product.colors.map((color) => (
              <li key={color.name}>
                {color.name}: {color.stock}
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={() => addToCart(product)}>
          Add to cart
        </button>
      </section>
    </main>
  );
}

export default ProductDetails;
