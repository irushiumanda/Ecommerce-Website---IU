import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSiteSettings } from "../../services/siteSettingsService";
import "./Home.css";

function Home() {
  const [homeHeroImage, setHomeHeroImage] = useState("");

  useEffect(() => {
    async function loadHomeSettings() {
      try {
        const settings = await getSiteSettings();
        setHomeHeroImage(settings.homeHeroImage || "");
      } catch (error) {
        setHomeHeroImage("");
      }
    }

    loadHomeSettings();
  }, []);

  return (
    <main className="home">
      <section
        className="home__hero"
        style={homeHeroImage ? { backgroundImage: `url(${homeHeroImage})` } : undefined}
      >
        <div className="home__hero-content">
          <h1>IU STORE</h1>
          <p>Fresh essentials and everyday favorites.</p>
        </div>
        <Link className="home__shop-button" to="/products">
          Shop now
        </Link>
      </section>
    </main>
  );
}

export default Home;
