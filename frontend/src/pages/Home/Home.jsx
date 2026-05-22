import ProductCard from "../../components/ProductCard/ProductCard";
import products from "../../data/products.json";
import "./Home.css";

function Home() {
  return (
    <main className="home">
      <section className="home__hero">
        <h1>Shop new arrivals</h1>
        <p>Fresh essentials and everyday favorites for your store.</p>
      </section>
      <section className="home__grid">
        {products.slice(0, 3).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}

export default Home;
