// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

dotenv.config();
const app = express();
let users = {};

// ✅ Base URLs
const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL || "http://192.168.31.194:3000";
const BACKEND_BASE_URL = `http://192.168.31.194:${process.env.PORT || 5001}`;

// ✅ Middleware
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://192.168.31.194:3000", // allow LAN device access
    ],
    credentials: true,
  })
);
app.use(express.json());

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ✅ Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  phone: { type: String },
  gender: { type: String, enum: ["Male", "Female", "Other"], default: "Other" },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  genres: { type: [String], default: [] },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
});

const User = mongoose.model("User", userSchema);

//
// ======================= AUTH =======================
//

// ✅ Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { name, age, phone, gender, email, password, genres } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name,
      age,
      phone,
      gender,
      email,
      password: hashedPassword,
      genres,
    });

    res.status(201).json({ message: "Signup successful!" });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required." });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || "defaultsecret",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        phone: user.phone,
        gender: user.gender,
        genres: user.genres,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

//
// ======================= PASSWORD RESET =======================
//

// ✅ Forgot Password

app.post("/api/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password)
      return res.status(400).json({ message: "Token and password required" });

    const hashed = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Reset link invalid or expired" });

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required." });

    const user = await User.findOne({ email });
    const genericResponse = {
      message: "If the email exists, a reset link has been sent.",
    };
    if (!user) return res.json(genericResponse);

    // Generate token
    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // ✅ Nodemailer (Gmail App Password)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "datapro2025@gmail.com",
        pass: "smclifcdtmktrrik", // remove spaces!
      },
    });

    const resetUrl = `${FRONTEND_BASE_URL}/reset-password?token=${token}`;

    await transporter.sendMail({
      from: `"MovieBox Support" <datapro2025@gmail.com>`,
      to: email,
      subject: "Reset your MovieBox password",
      html: `
        <h2>MovieBox Password Reset</h2>
        <p>Click the link below to reset your password (valid for 1 hour):</p>
        <a href="${resetUrl}" target="_blank">${resetUrl}</a>
        <p>If you didn’t request this, ignore this email.</p>
      `,
    });

    res.json(genericResponse);
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: "Error sending reset email." });
  }
});

// ✅ Reset Password
app.post("/api/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password)
      return res.status(400).json({ message: "Token and password required." });

    const hashed = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res
        .status(400)
        .json({ message: "Reset link invalid or expired." });

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful." });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

//
// ======================= USER INFO =======================
//
app.get("/api/user-info", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer "))
      return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");
    const user = await User.findById(decoded.id).select(
      "name email age phone gender genres"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    console.error("User Info Error:", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
});
// ======================= PROFILE =======================

// ✅ Get profile
app.get("/api/profile", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer "))
      return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");
    const user = await User.findById(decoded.id).select(
      "name email age phone gender genres"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    console.error("Profile Fetch Error:", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

// ✅ Update profile
app.put("/api/profile", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer "))
      return res.status(401).json({ message: "No token" });

    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");

    const { name, age, phone, gender, genres } = req.body;
    const user = await User.findByIdAndUpdate(
      decoded.id,
      { name, age, phone, gender, genres },
      { new: true }
    ).select("name email age phone gender genres");

    res.json({ user });
  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

//
// ======================= SERVER START =======================
//
app.get("/", (req, res) => {
  res.send("🎬 MovieBox API is running...");
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on ${BACKEND_BASE_URL}`);
});
