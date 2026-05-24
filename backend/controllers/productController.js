const Product = require("../models/Product");

const PRODUCT_STATUSES = ["Available", "Unavailable", "Out of Stock"];

function normalizeProduct(product) {
  const images = product.images?.length ? product.images : [product.image].filter(Boolean);

  return {
    colors: product.colors || [],
    description: product.description,
    id: product._id,
    image: images[0] || "",
    images,
    name: product.name,
    price: product.price,
    productCode: product.productCode,
    sizeChartImage: product.sizeChartImage || "",
    status: product.status,
  };
}

function buildProductPayload(body) {
  const colors = Array.isArray(body.colors)
    ? body.colors
        .map((color) => ({
          name: String(color.name || "").trim(),
          sizes: Array.isArray(color.sizes)
            ? color.sizes
                .map((size) => ({
                  stock: Number(size.stock) || 0,
                  ukSize: String(size.ukSize || "").trim(),
                }))
                .filter((size) => size.ukSize)
            : [],
          stock: Number(color.stock) || 0,
        }))
        .filter((color) => color.name)
    : [];

  const images = Array.isArray(body.images)
    ? body.images.filter(Boolean).slice(0, 5)
    : [];

  return {
    colors,
    description: String(body.description || "").trim(),
    images,
    name: String(body.name || "").trim(),
    price: Number(body.price),
    productCode: String(body.productCode || "").trim(),
    sizeChartImage: String(body.sizeChartImage || "").trim(),
    status: body.status || "Available",
  };
}

function validateProductPayload(payload) {
  if (!payload.name || !payload.productCode || !payload.description || !payload.price) {
    return "Name, product code, price, and description are required";
  }

  if (payload.price <= 0) {
    return "Price must be greater than zero";
  }

  if (payload.images.length < 1 || payload.images.length > 5) {
    return "Please add 1 to 5 product images";
  }

  if (!PRODUCT_STATUSES.includes(payload.status)) {
    return "Please select a valid product status";
  }

  if (payload.colors.length === 0) {
    return "Please add at least one available colour";
  }

  if (payload.colors.some((color) => color.sizes.length === 0)) {
    return "Please add at least one UK size for each colour";
  }

  if (!payload.sizeChartImage) {
    return "Please add a size chart image";
  }

  return "";
}

async function getProducts(req, res) {
  const products = await Product.find();
  res.json(products.map(normalizeProduct));
}

async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  return res.json(normalizeProduct(product));
}

async function createProduct(req, res) {
  try {
    const payload = buildProductPayload(req.body);
    const validationMessage = validateProductPayload(payload);

    if (validationMessage) {
      return res.status(400).json({ message: validationMessage });
    }

    const product = await Product.create(payload);

    return res.status(201).json({ message: "Product created", product: normalizeProduct(product) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A product with this code already exists" });
    }

    console.error("Product creation failed", error);
    return res.status(500).json({ message: "Product creation failed" });
  }
}

async function updateProduct(req, res) {
  try {
    const payload = buildProductPayload(req.body);
    const validationMessage = validateProductPayload(payload);

    if (validationMessage) {
      return res.status(400).json({ message: validationMessage });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json({ message: "Product updated", product: normalizeProduct(product) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A product with this code already exists" });
    }

    console.error("Product update failed", error);
    return res.status(500).json({ message: "Product update failed" });
  }
}

module.exports = { createProduct, getProductById, getProducts, updateProduct };
