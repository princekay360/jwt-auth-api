require("dotenv").config();

const bcrypt = require("bcrypt");
const express = require("express");
const jwt = require("jsonwebtoken");
const authenticateToken = require("./authMiddleware");
const { createUser, findUserByUsername, toPublicUser } = require("./userStore");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const SALT_ROUNDS = 12;

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET is not set. Using a development-only fallback secret.");
  process.env.JWT_SECRET = "development-secret-change-before-production";
}

app.use(express.json());

function isValidUsername(username) {
  return typeof username === "string" && /^[a-zA-Z0-9_]{3,30}$/.test(username);
}

function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}

app.get("/", (req, res) => {
  res.json({
    message: "JWT Auth API",
    endpoints: ["POST /register", "POST /login", "GET /profile"]
  });
});

app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!isValidUsername(username)) {
      return res.status(400).json({
        message: "Username must be 3-30 characters and contain only letters, numbers, or underscores"
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    const existingUser = await findUserByUsername(username);
    if (existingUser) {
      return res.status(409).json({ message: "Username is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({ username, passwordHash });

    return res.status(201).json({
      message: "User registered successfully",
      user: toPublicUser(user)
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to register user" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
      { username: user.username },
      process.env.JWT_SECRET,
      { subject: user.id, expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      message: "Login successful",
      token,
      tokenType: "Bearer",
      expiresIn: JWT_EXPIRES_IN
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Unable to login user" });
  }
});

app.get("/profile", authenticateToken, (req, res) => {
  res.json({
    message: "Profile retrieved successfully",
    user: req.user
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`JWT Auth API running on http://localhost:${PORT}`);
});
