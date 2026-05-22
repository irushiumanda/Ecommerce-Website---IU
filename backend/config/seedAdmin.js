const User = require("../models/User");
const { hashPassword } = require("../utils/password");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function seedAdmin() {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return;
  }

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    if (existingAdmin.role !== "admin") {
      existingAdmin.role = "admin";
      await existingAdmin.save();
    }

    return;
  }

  await User.create({
    email,
    name: process.env.ADMIN_NAME || "IU STORE Admin",
    password: hashPassword(password),
    role: "admin",
  });

  console.log("Admin account ready");
}

module.exports = seedAdmin;
