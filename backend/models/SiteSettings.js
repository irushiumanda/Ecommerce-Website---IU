const mongoose = require("mongoose");

const siteSettingsSchema = new mongoose.Schema(
  {
    homeHeroImage: { default: "", type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteSettings", siteSettingsSchema);
