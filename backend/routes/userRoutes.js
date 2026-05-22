const express = require("express");
const { loginAdmin, loginUser, registerUser } = require("../controllers/userController");

const router = express.Router();

router.post("/login", loginUser);
router.post("/admin-login", loginAdmin);
router.post("/register", registerUser);

module.exports = router;
