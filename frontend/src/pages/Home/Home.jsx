import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getSiteSettings } from "../../services/siteSettingsService";
import "./Home.css";

const HOME_HERO_IMAGE_KEY = "iu-store-home-hero-image";

function Home() {
  const [homeHeroImage, setHomeHeroImage] = useState(() => {
    return localStorage.getItem(HOME_HERO_IMAGE_KEY) || "";
  });
  const homeHeroImageRef = useRef(homeHeroImage);

  useEffect(() => {
    let isMounted = true;

    async function loadHomeSettings() {
      try {
        const settings = await getSiteSettings();
        const nextHeroImage = settings.homeHeroImage || "";

        if (!nextHeroImage) {
          localStorage.removeItem(HOME_HERO_IMAGE_KEY);
          if (isMounted) {
            homeHeroImageRef.current = "";
            setHomeHeroImage("");
          }
          return;
        }

        localStorage.setItem(HOME_HERO_IMAGE_KEY, nextHeroImage);

        if (nextHeroImage === homeHeroImageRef.current) {
          return;
        }

        const image = new Image();
        image.src = nextHeroImage;
        image.onload = () => {
          if (isMounted) {
            homeHeroImageRef.current = nextHeroImage;
            setHomeHeroImage(nextHeroImage);
          }
        };
        image.onerror = () => {
          if (isMounted && !homeHeroImageRef.current) {
            setHomeHeroImage("");
          }
        };
      } catch (error) {
        if (isMounted && !homeHeroImageRef.current) {
          setHomeHeroImage("");
        }
      }
    }

    loadHomeSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="home">
      <section className="home__hero">
        {homeHeroImage ? (
          <img
            alt=""
            className="home__hero-image"
            decoding="async"
            fetchPriority="high"
            loading="eager"
            src={homeHeroImage}
          />
        ) : null}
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
