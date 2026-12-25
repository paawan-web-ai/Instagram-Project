const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

const normalizeOrigin = (origin) => origin?.trim().replace(/\/$/, "");

// Keep a safe local fallback, while FRONTEND_URLS lets each deployment add its
// exact public frontend URL without requiring another code change.
const defaultOrigins = [
  "http://localhost:5173",
  "https://instagram-project-hrpmeca44-paawan-web-ais-projects.vercel.app",
  "https://instagram-project-kxmfgu7tw-paawan-web-ais-projects.vercel.app",
  "https://instagram-project-nine-alpha.vercel.app",
  "https://instagram-project-769p.vercel.app",
  "https://instagram-project-fwgx.vercel.app",
];

// Matches Vercel preview URLs owned by this project/team slug
const vercelPreviewPattern =
  /^https:\/\/instagram-project-[a-z0-9-]+-paawan-web-ais-projects\.vercel\.app$/;

const configuredOrigins = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set(
  [...defaultOrigins, ...configuredOrigins].map(normalizeOrigin),
);

const isOriginAllowed = (normalizedOrigin) =>
  !normalizedOrigin ||
  allowedOrigins.has(normalizedOrigin) ||
  vercelPreviewPattern.test(normalizedOrigin);

const corsOptions = {
  origin: (origin, callback) => {
    const normalizedOrigin = normalizeOrigin(origin);

    // Requests without an Origin header (health checks, curl, server-to-server)
    // do not need CORS headers and should continue normally.
    if (isOriginAllowed(normalizedOrigin)) {
      return callback(null, true);
    }

    console.warn(`Blocked CORS origin: ${normalizedOrigin}`);
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// CORS MUST COME BEFORE ROUTES
app.use(cors(corsOptions));
// Use "/{*splat}" for Express 5; if you are on Express 4, swap to "*"
app.options("/{*splat}", cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Routes
const authRouter = require("./routes/auth.routes");
const postRouter = require("./routes/post.routes");
const userRouter = require("./routes/user.routes");

app.use("/api/auth", authRouter);
app.use("/api/post", postRouter);
app.use("/api/user", userRouter);

module.exports = app;
