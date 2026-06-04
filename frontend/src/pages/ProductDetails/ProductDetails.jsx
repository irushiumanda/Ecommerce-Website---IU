import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import fallbackProducts from "../../data/products.json";
import { getProducts } from "../../services/productService";
import "./ProductDetails.css";

const MAGNIFIER_SIZE = 160;
const MAGNIFIER_ZOOM = 2;

function getUkSizeNumber(size) {
  return Number(String(size.ukSize).replace(/\D/g, "")) || 0;
}

function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, getAvailableStock } = useCart();
  const [products, setProducts] = useState(fallbackProducts);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [magnifier, setMagnifier] = useState({
    backgroundX: 0,
    backgroundY: 0,
    backgroundHeight: 0,
    backgroundWidth: 0,
    isVisible: false,
    x: 0,
    y: 0,
  });
  const [message, setMessage] = useState("");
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

  const productTitle = product.productCode
    ? `${product.name} (${product.productCode})`
    : product.name;
  const selectedColorOption = product.colors?.find((color) => color.name === selectedColor);
  const availableSizes = selectedColorOption?.sizes?.length
    ? [...selectedColorOption.sizes].sort((firstSize, secondSize) =>
        getUkSizeNumber(firstSize) - getUkSizeNumber(secondSize)
      )
    : selectedColorOption
      ? [{ stock: selectedColorOption.stock, ukSize: "UK size" }]
      : [];
  const selectedStock =
    selectedColor && selectedSize ? getAvailableStock(product, selectedColor, selectedSize) : null;
  const isOutOfStock = selectedColor && selectedSize && selectedStock <= 0;
  const canUseCart = user?.role === "user";

  function handleAddToCart() {
    if (!user) {
      setMessage("Please login to add items to your cart.");
      return;
    }

    if (!canUseCart) {
      setMessage("Admin accounts cannot add items to cart.");
      return;
    }

    const wasAdded = addToCart(product, selectedColor, selectedSize);
    setMessage(wasAdded ? "Item added to cart." : "Out of stock");
  }

  function handleImagePointerMove(event) {
    const imageBounds = event.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(event.clientX - imageBounds.left, 0), imageBounds.width);
    const y = Math.min(Math.max(event.clientY - imageBounds.top, 0), imageBounds.height);

    setMagnifier({
      backgroundHeight: imageBounds.height * MAGNIFIER_ZOOM,
      backgroundWidth: imageBounds.width * MAGNIFIER_ZOOM,
      backgroundX: x * MAGNIFIER_ZOOM - MAGNIFIER_SIZE / 2,
      backgroundY: y * MAGNIFIER_ZOOM - MAGNIFIER_SIZE / 2,
      isVisible: true,
      x,
      y,
    });
  }

  return (
    <main className="product-details">
      <div
        className="product-details__image-zoom"
        onMouseMove={handleImagePointerMove}
        onMouseLeave={() => setMagnifier((currentMagnifier) => ({ ...currentMagnifier, isVisible: false }))}
      >
        <img className="product-details__image" src={product.image} alt={product.name} />
        {magnifier.isVisible && (
          <div
            className="product-details__magnifier"
            style={{
              backgroundImage: `url(${product.image})`,
              backgroundPosition: `-${magnifier.backgroundX}px -${magnifier.backgroundY}px`,
              backgroundSize: `${magnifier.backgroundWidth}px ${magnifier.backgroundHeight}px`,
              left: `${magnifier.x}px`,
              top: `${magnifier.y}px`,
            }}
          />
        )}
      </div>
      <section>
        <h1>{productTitle}</h1>
        {product.productCode && <p>Code: {product.productCode}</p>}
        <p>{product.description}</p>
        <strong>LKR {Number(product.price).toFixed(2)}</strong>
        {product.status && <p>Status: {product.status}</p>}
        {product.colors?.length > 0 && (
          <label className="product-details__field">
            Color
            <select
              onChange={(event) => {
                setSelectedColor(event.target.value);
                setSelectedSize("");
                setMessage("");
              }}
              value={selectedColor}
            >
              <option value="">Select color</option>
              {product.colors.map((color) => (
                <option key={color.name} value={color.name}>
                  {color.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {selectedColor && (
          <label className="product-details__field">
            UK Size
            <select
              onChange={(event) => {
                setSelectedSize(event.target.value);
                setMessage("");
              }}
              value={selectedSize}
            >
              <option value="">Select UK size</option>
              {availableSizes.map((size) => (
                <option key={size.ukSize} value={size.ukSize}>
                  {size.ukSize}
                </option>
              ))}
            </select>
          </label>
        )}
        {product.sizeChartImage && (
          <button type="button" onClick={() => setIsSizeChartOpen(true)}>
            View size chart
          </button>
        )}
        {selectedColor && selectedSize && (
          <p className="product-details__stock">
            {isOutOfStock ? "Out of stock" : `${selectedStock} items are left`}
          </p>
        )}
        <button type="button" disabled={!selectedColor || !selectedSize || isOutOfStock} onClick={handleAddToCart}>
          Add to cart
        </button>
        {message && <p className="product-details__message">{message}</p>}
      </section>
      {isSizeChartOpen && (
        <div className="product-details__modal" role="dialog" aria-modal="true">
          <div className="product-details__modal-content">
            <button
              aria-label="Close size chart"
              className="product-details__modal-close"
              type="button"
              onClick={() => setIsSizeChartOpen(false)}
            >
              x
            </button>
            <img src={product.sizeChartImage} alt={`${product.name} size chart`} />
          </div>
        </div>
      )}
    </main>
  );
}

export default ProductDetails;
