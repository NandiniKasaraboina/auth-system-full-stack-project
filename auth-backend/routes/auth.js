import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();


// 🔥 SIGNUP
router.post("/signup", async (req, res) => {
  console.log("Signup API hit");
  console.log("Request Body:", req.body);

  const { email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    email,
    password: hashedPassword
  });

  await user.save();

  console.log("User saved:", user);

  res.json({ message: "User registered" });
});


// 🔐 LOGIN (UPDATED WITH DEBUG)
router.post("/login", async (req, res) => {
  console.log("🔐 Login API hit");
  console.log("Request Body:", req.body);

  const { email, password } = req.body;

  // check user
  const user = await User.findOne({ email });
  console.log("User found:", user);

  if (!user) {
    console.log("❌ User not found");
    return res.status(400).json({ message: "User not found" });
  }

  // compare password
  const isMatch = await bcrypt.compare(password, user.password);
  console.log("Password match:", isMatch);

  if (!isMatch) {
    console.log("❌ Wrong password");
    return res.status(400).json({ message: "Wrong password" });
  }

  // generate token
  const token = jwt.sign({ id: user._id }, "secretkey");
  console.log("✅ Generated token:", token);

  res.json({ token });
});


// 🔒 PROTECTED ROUTE
router.get("/profile", authMiddleware, (req, res) => {
  console.log("🔐 Protected route accessed");
  console.log("User from token:", req.user);

  res.json({
    message: "Welcome to profile",
    user: req.user
  });
});

export default router;