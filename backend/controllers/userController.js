async function registerUser(req, res) {
  res.status(201).json({ message: "User registered", user: req.body });
}

async function loginUser(req, res) {
  res.json({ message: "User logged in", user: req.body });
}

module.exports = { loginUser, registerUser };
