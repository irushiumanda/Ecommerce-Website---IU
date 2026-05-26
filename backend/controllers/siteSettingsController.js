const SiteSettings = require("../models/SiteSettings");

function normalizeSettings(settings) {
  return {
    homeHeroImage: settings?.homeHeroImage || "",
  };
}

async function getSettings(req, res) {
  const settings = await SiteSettings.findOne();
  res.json(normalizeSettings(settings));
}

async function updateSettings(req, res) {
  try {
    const payload = {
      homeHeroImage: String(req.body.homeHeroImage || "").trim(),
    };

    if (!payload.homeHeroImage) {
      return res.status(400).json({ message: "Please add a home page image" });
    }

    const settings = await SiteSettings.findOneAndUpdate({}, payload, {
      new: true,
      upsert: true,
    });

    return res.json({
      message: "Home page image updated",
      settings: normalizeSettings(settings),
    });
  } catch (error) {
    console.error("Site settings update failed", error);
    return res.status(500).json({ message: "Site settings update failed" });
  }
}

module.exports = { getSettings, updateSettings };
