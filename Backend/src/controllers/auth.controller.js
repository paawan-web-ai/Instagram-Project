const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redis = require("../config/casches");

const getAuthCookieOptions = (req) => {
  const forwardedProto = req.get("x-forwarded-proto");
  const isHttps =
    req.secure ||
    forwardedProto === "https" ||
    process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  };
};

const getClearCookieOptions = (req) => {
  const { maxAge, ...clearOptions } = getAuthCookieOptions(req);
  return clearOptions;
};

async function registerController(req, res) {
  const { username, email, password, bio, profileImage } = req.body || {};

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "username, email, and password are required",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured on the server",
    });
  }

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isUserAlreadyExists) {
    return res.status(409).json({
      message:
        isUserAlreadyExists.username === username
          ? "username already exists"
          : "email already exists",
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hash,
    bio,
    profileImage,
  });

  const token = jwt.sign(
    { id: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token, getAuthCookieOptions(req));

  return res.status(201).json({
    message: "user registered successfully",
    user: {
      username: user.username,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
    },
  });
}

async function loginController(req, res) {
  const { identifier, username, email, password } = req.body || {};
  const loginIdentifier = String(identifier ?? username ?? email ?? "").trim();

  if (!loginIdentifier || typeof password !== "string" || !password) {
    return res.status(400).json({
      message: "identifier and password are required",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured on the server",
    });
  }

  const user = await userModel.findOne({
    $or: [{ username: loginIdentifier }, { email: loginIdentifier }],
  });

  if (!user) {
    return res.status(401).json({
      message: "Invalid username/email or password",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Invalid username/email or password",
    });
  }

  const token = jwt.sign(
    { id: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );

  res.cookie("token", token, getAuthCookieOptions(req));

  return res.status(200).json({
    message: "user loggedIn successfully",
    user: {
      username: user.username,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
    },
  });
}

async function getMeController(req, res) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await userModel.findById(userId);
  if (!user) {
    return res.status(401).json({ message: "User no longer exists" });
  }

  return res.status(200).json({
    user: {
      username: user.username,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
    },
  });
}

async function logoutController(req, res) {
  const token = req.cookies?.token;
  res.clearCookie("token", getClearCookieOptions(req));

  if (token) {
    await redis.set(token, Date.now().toString(), "EX", 60 * 60);
  }

  return res.status(200).json({
    message: "Logout successfully",
  });
}

module.exports = {
  registerController,
  loginController,
  getMeController,
  logoutController,
};
