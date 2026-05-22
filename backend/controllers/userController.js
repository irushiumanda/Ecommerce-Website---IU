const User = require("../models/User");
const { hashPassword } = require("../utils/password");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function publicUser(user) {
  return {
    email: user.email,
    id: user._id,
    name: user.name,
    role: user.role,
  };
}

async function registerUser(req, res) {
  try {
    const { email, name, password } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      email: normalizedEmail,
      name: String(name).trim(),
      password: hashPassword(password),
      role: "user",
    });

    res.status(201).json({ message: "User registered", user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    console.error("User registration failed", error);
    res.status(500).json({ message: "User registration failed. Please check the database connection." });
  }
}

async function loginUser(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: normalizeEmail(email),
    password: hashPassword(password),
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ message: "Logged in", user: publicUser(user) });
}

async function loginAdmin(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: normalizeEmail(email),
    password: hashPassword(password),
    role: "admin",
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid admin email or password" });
  }

  res.json({ message: "Admin logged in", user: publicUser(user) });
}

module.exports = { loginAdmin, loginUser, registerUser };
