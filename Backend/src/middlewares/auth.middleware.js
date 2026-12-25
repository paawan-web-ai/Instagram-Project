const jwt = require("jsonwebtoken");
const redis = require("../config/casches");

async function identifyUser(req, res, next) {
  const token = req.cookies?.token;

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured on the server");
    return res.status(500).json({
      message: "Authentication is not configured on the server",
    });
  }

  if (!token) {
    return res.status(401).json({
      message: "token not provided,unauthorized access",
    });
  }

  const isTokenBlackListed = await redis.get(token);

  if (isTokenBlackListed) {
    return res.status(401).json({
      message: "invalid token",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    console.warn(`JWT verification failed: ${err.name}`);
    return res.status(401).json({
      message: "unauthorized user",
    });
  }

  req.user = decoded;
  next();
}

module.exports = {
  identifyUser,
};
