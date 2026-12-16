const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const { User } = require("../models");
const generateToken = require("../utils/generateToken");

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
});

const register = asyncHandler(async (req, res) => {
  try{
     const { name, email, password } = req.body;
  console.log("Received registration request:", req.body);
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required.");
  }
  if (String(password).length < 8) {
    res.status(400);
    throw new Error("Password must be at least 8 characters long.");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    res.status(409);
    throw new Error("An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: hashedPassword
  });

  res.status(201).json({
    success: true,
    message: "Registration successful.",
    data: {
      user: publicUser(user),
      token: generateToken(user.id)
    }
  });
  }catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ success: false, message: "Server error during registration." });
  }
 
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required.");
  }

  const user = await User.findOne({
    where: { email: String(email).trim().toLowerCase() }
  });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  res.json({
    success: true,
    message: "Login successful.",
    data: {
      user: publicUser(user),
      token: generateToken(user.id)
    }
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: "User fetched successfully.",
    data: { user: req.user }
  });
});

module.exports = { register, login, getMe };
