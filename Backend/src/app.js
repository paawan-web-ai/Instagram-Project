const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

const normalizeOrigin = (origin) => origin?.trim().replace(/\/$/, "");

const defaultOrigins = [
  "http://localhost:5173",
  "https://instagram-project-nine-alpha.vercel.app",
  "https://instagram-project-769p.vercel.app",
  "https://instagram-project-fwgx.vercel.app",
];

const configuredOrigins = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set(
  [...defaultOrigins, ...configuredOrigins].map(normalizeOrigin),
);

// Matches any Vercel deployment URL for this project/team
const isVercelPreview = (origin) =>
  /^https:\/\/instagram-project(-[a-z0-9-]+)?(-paawan-web-ais-projects)?\.vercel\.app$/.test(
    origin,
  );

const corsOptions = {
  origin: (origin, callback) => {
    const normalized = normalizeOrigin(origin);
    if (
      !normalized ||
      allowedOrigins.has(normalized) ||
      isVercelPreview(normalized)
    ) {
      return callback(null, true);
    }
    console.warn("Blocked CORS origin:", normalized);
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// CORS MUST COME BEFORE ROUTES
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const authRouter = require("./routes/auth.routes");
const postRouter = require("./routes/post.routes");
const userRouter = require("./routes/user.routes");

app.use("/api/auth", authRouter);
app.use("/api/post", postRouter);
app.use("/api/user", userRouter);

module.exports = app;
