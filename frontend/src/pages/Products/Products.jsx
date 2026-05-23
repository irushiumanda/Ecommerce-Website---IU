import { useEffect, useState } from "react";
import ProductCard from "../../components/ProductCard/ProductCard";
import fallbackProducts from "../../data/products.json";
import { getProducts } from "../../services/productService";
import "./Products.css";

function Products() {
  const [products, setProducts] = useState(fallbackProducts);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await getProducts();
        setProducts(response.length ? response : fallbackProducts);
      } catch {
        setProducts(fallbackProducts);
      }
    }

    loadProducts();
  }, []);

  return (
    <main className="products-page">
      <h1>Products</h1>
      <section className="products-page__grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}

export default Products;
