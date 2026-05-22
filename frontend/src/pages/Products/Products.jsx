import ProductCard from "../../components/ProductCard/ProductCard";
import products from "../../data/products.json";
import "./Products.css";

function Products() {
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
