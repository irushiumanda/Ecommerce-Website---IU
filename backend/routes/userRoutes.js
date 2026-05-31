const express = require("express");
const {
  changePassword,
  forgotPassword,
  loginAdmin,
  loginWithGoogle,
  loginUser,
  registerUser,
  updateUserProfile,
} = require("../controllers/userController");

const router = express.Router();

router.post("/login", loginUser);
router.post("/admin-login", loginAdmin);
router.post("/google-login", loginWithGoogle);
router.post("/forgot-password", forgotPassword);
router.post("/register", registerUser);
router.put("/:id/profile", updateUserProfile);
router.put("/:id/password", changePassword);

module.exports = router;
