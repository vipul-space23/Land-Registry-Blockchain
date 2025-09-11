// // const express = require('express');
// // const dotenv = require('dotenv');
// // const cors = require('cors');
// // const cookieParser = require('cookie-parser');
// // const path = require('path');
// // const connectDB = require('./config/db');
// // const authRoutes = require('./routes/authRoutes');
// // const kycRoutes = require('./routes/kycRoutes');
// // const propertyRoutes = require('./routes/propertyRoutes');
// // const verifierRoutes = require('./routes/verifierRoutes');

// // // Load environment variables
// // dotenv.config();

// // // Connect to the database
// // connectDB();

// // const app = express();

// // // Middleware
// // app.use(cors({
// //     origin: 'http://localhost:5173', // This is the corrected line to match your frontend
// //     credentials: true,
// // }));
// // app.use(express.json());
// // app.use(cookieParser());
// // app.use('/api/verifier', verifierRoutes);

// // // API Routes
// // app.use('/api/auth', authRoutes);
// // app.use('/api/kyc', kycRoutes);
// // app.use('/api/properties', propertyRoutes);

// // const PORT = process.env.PORT || 5000;

// // app.listen(PORT, () => console.log(`Server running on port ${PORT}`));\



// const express = require('express');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');
// const authRoutes = require('./routes/authRoutes');

// const app = express();

// // Middleware
// app.use(express.json());
// app.use(cookieParser());
// app.use(cors({
//   origin: 'http://localhost:5173', // Your frontend URL
//   credentials: true
// }));

// // Routes
// app.use('/api/auth', authRoutes);

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ message: 'Something went wrong!' });
// });

// server.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: "http://localhost:5173", // your frontend URL
  credentials: true
}));

// In-memory "users database"
let users = [];
let sessions = {};

// REGISTER
app.post("/api/auth/register", (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email & password required" });
  }
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ success: false, message: "User already exists" });
  }

  const newUser = { id: Date.now(), name, email, phone, password, role };
  users.push(newUser);

  res.json({ success: true, user: newUser });
});

// LOGIN
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  const token = Date.now().toString();
  sessions[token] = user;

  res.cookie("auth_token", token, { httpOnly: true });
  res.json({ success: true, user });
});

// GET CURRENT USER
app.get("/api/auth/me", (req, res) => {
  const token = req.cookies.auth_token;
  const user = sessions[token];
  if (!user) {
    return res.status(401).json({ success: false, message: "Not authenticated" });
  }
  res.json({ success: true, user });
});

// LOGOUT
app.post("/api/auth/logout", (req, res) => {
  const token = req.cookies.auth_token;
  delete sessions[token];
  res.clearCookie("auth_token");
  res.json({ success: true, message: "Logged out" });
});

app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});
