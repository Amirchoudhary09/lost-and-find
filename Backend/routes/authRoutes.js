import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { User } from "../models/usermodel.js";

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_jwt_secret_key", {
    expiresIn: "30d",
  });
};

// @desc    Register a new user
// @route   POST /auth/signup
// @access  Public
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please enter all fields" });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    if (user) {
      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Authenticate user & get token
// @route   POST /auth/login
// @access  Public
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Please enter all fields" });
    }

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Google login
// @route   POST /auth/google
// @access  Public
router.post("/google", async (req, res) => {
  const { credential } = req.body;

  try {
    if (!credential) {
      return res.status(400).json({ message: "Credential token is required" });
    }

    let googleId, email, name, picture;

    // Verify Google ID token (Instantiated inside handler to ensure process.env is ready)
    const googleClientId = process.env.GOOGLE_CLIENT_ID;

    if (googleClientId && googleClientId !== "your_google_client_id_here") {
      const googleClient = new OAuth2Client(googleClientId);
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      const payload = ticket.getPayload();
      googleId = payload.sub;
      email = payload.email;
      name = payload.name;
      picture = payload.picture;
    } else {
      // Fallback decode for development when client ID is not configured on backend
      const decoded = jwt.decode(credential);
      if (!decoded) {
        return res.status(400).json({ message: "Invalid token" });
      }
      googleId = decoded.sub;
      email = decoded.email;
      name = decoded.name;
      picture = decoded.picture;
    }

    // Find or create user
    let user = await User.findOne({ email });

    if (user) {
      // If user exists but didn't have googleId linked, update it
      if (!user.googleId) {
        user.googleId = googleId;
        user.picture = picture || user.picture;
        await user.save();
      }
    } else {
      user = await User.create({
        name,
        email,
        googleId,
        picture,
      });
    }

    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(500).json({ message: "Google authentication failed" });
  }
});

// @desc    Demo Quick Login (for development bypass)
// @route   POST /auth/demo
// @access  Public
router.post("/demo", async (req, res) => {
  try {
    let user = await User.findOne({ email: "demo@example.com" });
    if (!user) {
      user = await User.create({
        name: "Demo User",
        email: "demo@example.com",
        picture: "https://avatar.iran.liara.run/public/boy",
      });
    }
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
