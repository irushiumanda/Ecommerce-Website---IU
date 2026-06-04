import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home/Home";
import Products from "./pages/Products/Products";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./components/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import Login from "./pages/Login/Login";
import ForgotPassword from "./pages/ForgotPassword/ForgotPassword";
import Register from "./pages/Register/Register";
import AdminPanel from "./pages/AdminPanel/AdminPanel";
import AdminHomePage from "./pages/AdminPanel/AdminHomePage";
import AdminItemsPage from "./pages/AdminPanel/AdminItemsPage";
import AdminPurchasesPage from "./pages/AdminPanel/AdminPurchasesPage";
import ProductFormPage from "./pages/AdminPanel/ProductFormPage";
import Profile from "./pages/Profile/Profile";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/admin" element={<AdminPanel />} />
      <Route path="/admin/home" element={<AdminHomePage />} />
      <Route path="/admin/items" element={<AdminItemsPage />} />
      <Route path="/admin/purchases" element={<AdminPurchasesPage />} />
      <Route path="/admin/products/new" element={<ProductFormPage />} />
      <Route path="/admin/products/:id/edit" element={<ProductFormPage />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default AppRoutes;
