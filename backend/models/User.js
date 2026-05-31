const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: { required: true, type: String, unique: true },
    name: { required: true, type: String },
    password: { required: true, type: String },
    address: { default: "", type: String },
    city: { default: "", type: String },
    googleId: { default: "", type: String },
    mobile: { default: "", type: String },
    profileImage: { default: "", type: String },
    province: { default: "", type: String },
    role: { default: "user", enum: ["user", "admin"], type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
