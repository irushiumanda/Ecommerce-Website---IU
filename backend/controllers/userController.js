const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { hashPassword } = require("../utils/password");

const googleClient = new OAuth2Client();

const PROVINCES = [
  "Western",
  "Central",
  "Southern",
  "Eastern",
  "Northern",
  "North Western",
  "North Central",
  "Sabaragamuwa",
  "Uva",
];

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function publicUser(user) {
  return {
    address: user.address,
    city: user.city,
    email: user.email,
    id: user._id,
    mobile: user.mobile,
    name: user.name,
    profileImage: user.profileImage,
    province: user.province,
    role: user.role,
  };
}

function makeGeneratedPassword(seed) {
  return hashPassword(`google:${seed}:${Date.now()}`);
}

async function verifyGoogleToken(idToken) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }

  const ticket = await googleClient.verifyIdToken({
    audience: process.env.GOOGLE_CLIENT_ID,
    idToken,
  });
  const profile = ticket.getPayload();

  if (!profile?.email || !profile.email_verified) {
    throw new Error("Google account email is not verified");
  }

  return profile;
}

async function registerUser(req, res) {
  try {
    const { address, city, email, mobile, name, password, province } = req.body;

    if (!address || !city || !email || !mobile || !name || !password || !province) {
      return res.status(400).json({
        message: "Name, email, mobile number, address, province, city, and password are required",
      });
    }

    if (!PROVINCES.includes(province)) {
      return res.status(400).json({ message: "Please select a valid province" });
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      address: String(address).trim(),
      city: String(city).trim(),
      email: normalizedEmail,
      mobile: String(mobile).trim(),
      name: String(name).trim(),
      password: hashPassword(password),
      province: String(province).trim(),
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

async function loginWithGoogle(req, res) {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: "Google credential is required" });
    }

    const profile = await verifyGoogleToken(credential);
    const normalizedEmail = normalizeEmail(profile.email);
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      let shouldSave = false;

      if (!user.googleId) {
        user.googleId = profile.sub;
        shouldSave = true;
      }

      if (!user.profileImage && profile.picture) {
        user.profileImage = profile.picture;
        shouldSave = true;
      }

      if (shouldSave) {
        await user.save();
      }
    } else {
      user = await User.create({
        email: normalizedEmail,
        googleId: profile.sub,
        name: profile.name || normalizedEmail.split("@")[0],
        password: makeGeneratedPassword(profile.sub),
        profileImage: profile.picture || "",
        role: "user",
      });
    }

    res.json({ message: "Google login successful", user: publicUser(user) });
  } catch (error) {
    console.error("Google login failed", error);
    res.status(401).json({ message: "Google login failed. Please try again." });
  }
}

async function updateUserProfile(req, res) {
  try {
    const { address, city, mobile, name, profileImage, province } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        address: address || "",
        city: city || "",
        mobile: mobile || "",
        name: name || "",
        profileImage: profileImage || "",
        province: province || "",
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Profile updated", user: publicUser(user) });
  } catch (error) {
    console.error("Profile update failed", error);
    res.status(500).json({ message: "Profile update failed" });
  }
}

async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (user.password !== hashPassword(currentPassword)) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = hashPassword(newPassword);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Password change failed", error);
    res.status(500).json({ message: "Password change failed" });
  }
}

async function forgotPassword(req, res) {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: "Email and new password are required" });
    }

    const user = await User.findOne({ email: normalizeEmail(email) });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email" });
    }

    user.password = hashPassword(newPassword);
    await user.save();

    res.json({ message: "Password reset successfully. You can login now." });
  } catch (error) {
    console.error("Password reset failed", error);
    res.status(500).json({ message: "Password reset failed" });
  }
}

module.exports = {
  changePassword,
  forgotPassword,
  loginAdmin,
  loginWithGoogle,
  loginUser,
  registerUser,
  updateUserProfile,
};
