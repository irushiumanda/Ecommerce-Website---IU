import { useEffect, useState } from "react";
import ProductCard from "../../components/ProductCard/ProductCard";
import fallbackProducts from "../../data/products.json";
import { getProducts } from "../../services/productService";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState(fallbackProducts);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const response = await getProducts();
        if (isMounted) {
          setProducts(response.length ? response : fallbackProducts);
          setLoadError("");
        }
      } catch (error) {
        if (isMounted) {
          setProducts(fallbackProducts);
          setLoadError(error.message || "The latest products could not be loaded.");
        }
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") {
        loadProducts();
      }
    }

    loadProducts();

    window.addEventListener("focus", loadProducts);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      isMounted = false;
      window.removeEventListener("focus", loadProducts);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  return (
    <main className="products-page">
      <h1>Products</h1>
      {loadError && <p role="status">{loadError} Showing saved sample products instead.</p>}
      <section className="products-page__grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}

export default Products;
