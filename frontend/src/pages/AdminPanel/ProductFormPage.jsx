import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  createProduct,
  getProduct,
  updateProduct,
} from "../../services/productService";
import "./AdminPanel.css";

const EMPTY_PRODUCT = {
  colors: [{ name: "", sizes: [{ stock: "", ukSize: "" }] }],
  description: "",
  images: [],
  name: "",
  price: "",
  productCode: "",
  sizeChartImage: "",
  status: "Available",
};

const PRODUCT_STATUSES = ["Available", "Unavailable", "Out of Stock"];
const UK_SIZE_OPTIONS = ["UK 4", "UK 6", "UK 8", "UK 10", "UK 12", "UK 14", "UK 16", "UK 18", "UK 20", "UK 22"];

function ProductFormPage() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = Boolean(id);

  useEffect(() => {
    if (user?.role === "admin" && id) {
      loadProduct();
    }
  }, [id, user?.role]);

  if (user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  async function loadProduct() {
    try {
      const product = await getProduct(id);
      setForm({
        colors: product.colors?.length
          ? product.colors.map((color) => ({
              name: color.name || "",
              sizes: color.sizes?.length
                ? color.sizes
                : [{ stock: color.stock || "", ukSize: "" }],
            }))
          : [{ name: "", sizes: [{ stock: "", ukSize: "" }] }],
        description: product.description || "",
        images: product.images || [],
        name: product.name || "",
        price: product.price || "",
        productCode: product.productCode || "",
        sizeChartImage: product.sizeChartImage || "",
        status: product.status || "Available",
      });
    } catch (error) {
      setStatus(error.message || "Product could not be loaded");
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(event) {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  function handleColorChange(index, field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      colors: currentForm.colors.map((color, colorIndex) =>
        colorIndex === index ? { ...color, [field]: value } : color
      ),
    }));
  }

  function addColor() {
    setForm((currentForm) => ({
      ...currentForm,
      colors: [...currentForm.colors, { name: "", sizes: [{ stock: "", ukSize: "" }] }],
    }));
  }

  function removeColor(index) {
    setForm((currentForm) => ({
      ...currentForm,
      colors: currentForm.colors.filter((_, colorIndex) => colorIndex !== index),
    }));
  }

  function handleSizeChange(colorIndex, sizeIndex, field, value) {
    setForm((currentForm) => ({
      ...currentForm,
      colors: currentForm.colors.map((color, currentColorIndex) =>
        currentColorIndex === colorIndex
          ? {
              ...color,
              sizes: color.sizes.map((size, currentSizeIndex) =>
                currentSizeIndex === sizeIndex ? { ...size, [field]: value } : size
              ),
            }
          : color
      ),
    }));
  }

  function addSize(colorIndex) {
    setForm((currentForm) => ({
      ...currentForm,
      colors: currentForm.colors.map((color, currentColorIndex) =>
        currentColorIndex === colorIndex
          ? { ...color, sizes: [...color.sizes, { stock: "", ukSize: "" }] }
          : color
      ),
    }));
  }

  function removeSize(colorIndex, sizeIndex) {
    setForm((currentForm) => ({
      ...currentForm,
      colors: currentForm.colors.map((color, currentColorIndex) =>
        currentColorIndex === colorIndex
          ? { ...color, sizes: color.sizes.filter((_, currentSizeIndex) => currentSizeIndex !== sizeIndex) }
          : color
      ),
    }));
  }

  function handleImagesChange(event) {
    const files = Array.from(event.target.files || []).slice(0, 5);

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(file);
          })
      )
    ).then((images) => {
      setForm((currentForm) => ({
        ...currentForm,
        images,
      }));
    });
  }

  function handleSizeChartChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((currentForm) => ({
        ...currentForm,
        sizeChartImage: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus("");

    const payload = {
      ...form,
      colors: form.colors.map((color) => ({
        name: color.name,
        sizes: color.sizes.map((size) => ({
          stock: Number(size.stock) || 0,
          ukSize: size.ukSize,
        })),
        stock: color.sizes.reduce((sum, size) => sum + (Number(size.stock) || 0), 0),
      })),
      price: Number(form.price),
    };

    try {
      const response = isEditing
        ? await updateProduct(id, payload)
        : await createProduct(payload);

      setStatus(response.message);
      setTimeout(() => navigate("/admin/items"), 900);
    } catch (error) {
      setStatus(error.message || "Product save failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <main className="admin-panel">Loading product...</main>;
  }

  return (
    <main className="admin-panel">
      <section className="admin-panel__header">
        <h1>{isEditing ? "Update Item" : "Add New Item"}</h1>
        <p>Enter item details, images, available colours, status, and stock.</p>
      </section>

      <section className="admin-panel__section">
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <input name="name" onChange={handleChange} placeholder="Item name" required value={form.name} />
          <input
            name="productCode"
            onChange={handleChange}
            placeholder="Product code"
            required
            value={form.productCode}
          />
          <input
            min="0"
            name="price"
            onChange={handleChange}
            placeholder="Price"
            required
            step="0.01"
            type="number"
            value={form.price}
          />
          <textarea
            name="description"
            onChange={handleChange}
            placeholder="Item description"
            required
            rows="4"
            value={form.description}
          />
          <select name="status" onChange={handleChange} required value={form.status}>
            {PRODUCT_STATUSES.map((productStatus) => (
              <option key={productStatus} value={productStatus}>
                {productStatus}
              </option>
            ))}
          </select>

          <label className="admin-product-form__file">
            Item Images
            <input accept="image/*" multiple onChange={handleImagesChange} type="file" />
          </label>
          <div className="admin-product-form__images">
            {form.images.map((image, index) => (
              <img alt={`${form.name || "Product"} ${index + 1}`} key={`${image}-${index}`} src={image} />
            ))}
          </div>

          <label className="admin-product-form__file">
            Size Chart Image
            <input accept="image/*" onChange={handleSizeChartChange} type="file" />
          </label>
          {form.sizeChartImage && (
            <div className="admin-product-form__images">
              <img alt={`${form.name || "Product"} size chart`} src={form.sizeChartImage} />
            </div>
          )}

          <div className="admin-product-form__colors">
            <h3>Available Colours and UK Sizes</h3>
            {form.colors.map((color, index) => (
              <div className="admin-product-form__color" key={index}>
                <input
                  onChange={(event) => handleColorChange(index, "name", event.target.value)}
                  placeholder="Colour"
                  required
                  value={color.name}
                />
                <div className="admin-product-form__sizes">
                  {color.sizes.map((size, sizeIndex) => (
                    <div className="admin-product-form__size" key={sizeIndex}>
                      <select
                        onChange={(event) => handleSizeChange(index, sizeIndex, "ukSize", event.target.value)}
                        required
                        value={size.ukSize}
                      >
                        <option value="">UK size</option>
                        {UK_SIZE_OPTIONS.map((ukSize) => (
                          <option key={ukSize} value={ukSize}>
                            {ukSize}
                          </option>
                        ))}
                      </select>
                      <input
                        min="0"
                        onChange={(event) => handleSizeChange(index, sizeIndex, "stock", event.target.value)}
                        placeholder="Items"
                        required
                        type="number"
                        value={size.stock}
                      />
                      {color.sizes.length > 1 && (
                        <button type="button" onClick={() => removeSize(index, sizeIndex)}>
                          Remove Size
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => addSize(index)}>
                    Add UK Size
                  </button>
                </div>
                {form.colors.length > 1 && (
                  <button type="button" onClick={() => removeColor(index)}>
                    Remove Colour
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addColor}>
              Add Colour
            </button>
          </div>

          <div className="admin-product-form__actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : isEditing ? "Update Product" : "Add Product"}
            </button>
            <Link className="admin-product-form__cancel" to="/admin/items">
              Cancel
            </Link>
          </div>
          {status && <p className="admin-product-form__status">{status}</p>}
        </form>
      </section>
    </main>
  );
}

export default ProductFormPage;
