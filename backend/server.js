const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const seedAdmin = require("./config/seedAdmin");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");
const siteSettingsRoutes = require("./routes/siteSettingsRoutes");

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
let databaseInitialization;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

function initializeDatabase() {
  if (!databaseInitialization) {
    databaseInitialization = connectDB()
      .then(seedAdmin)
      .catch((error) => {
        databaseInitialization = undefined;
        throw error;
      });
  }

  return databaseInitialization;
}

app.use((req, res, next) => {
  initializeDatabase().then(() => next()).catch(next);
});

app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/site-settings", siteSettingsRoutes);

app.get("/", (req, res) => {
  res.send("Ecommerce API is running");
});

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server running on port ${port}`);
      });
    })
    .catch((error) => {
      console.error("Database connection failed", error);
      process.exit(1);
    });
}

module.exports = app;
