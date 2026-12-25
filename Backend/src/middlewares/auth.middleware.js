const jwt = require("jsonwebtoken");
const redis = require("../config/casches");

async function identifyUser(req, res, next) {
  const token = req.cookies.token;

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
