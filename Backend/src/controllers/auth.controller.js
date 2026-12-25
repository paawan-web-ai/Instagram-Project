const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redis = require("../config/casches");

const getAuthCookieOptions = (req) => {
  // Render terminates TLS at its proxy, so trust the forwarded protocol when
  // deciding whether a cross-site cookie may be marked Secure.
  const isHttps = req.secure || req.get("x-forwarded-proto") === "https";

  return {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    maxAge: 24 * 60 * 60 * 1000,
  };
};

async function registerController(req, res) {
  const { username, email, password, bio, profileImage } = req.body;

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isUserAlreadyExists) {
    return res.status(404).json({
      message:
        "user already exists " +
        (isUserAlreadyExists.username === username
          ? "username already exists"
          : "email already exists"),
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
    {
      id: user._id.toString(),
      username: user.username,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

  res.cookie("token", token, getAuthCookieOptions(req));

  res.status(201).json({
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

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "JWT_SECRET is not configured on the server",
    });
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),
      username: user.username,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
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
  const userId = req.user.id;

  const user = await userModel.findById(userId);

  if (!user) {
    return res.status(401).json({
      message: "User no longer exists",
    });
  }

  res.status(200).json({
    user: {
      username: user.username,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
    },
  });
}

async function logoutController(req, res) {
  const token = req.cookies.token;
  res.clearCookie("token", getAuthCookieOptions(req));

  await redis.set(token, Date.now().toString(), "EX", 60 * 60);

  res.status(200).json({
    message: "Logout successfully",
  });
}

module.exports = {
  registerController,
  loginController,
  getMeController,
  logoutController,
};
