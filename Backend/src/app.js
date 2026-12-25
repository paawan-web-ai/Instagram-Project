const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

const defaultOrigins = [
  "http://localhost:5173",
  "https://instagram-project-nine-alpha.vercel.app",
  "https://instagram-project-769p.vercel.app",
  "https://instagram-project-fwgx.vercel.app",
];
const configuredOrigins = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean); 
const allowedOrigins = [...new Set([...defaultOrigins, ...configuredOrigins])];

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  if (allowedOrigins.includes("*")) {
    return true;
  }

  return allowedOrigins.includes(origin.replace(/\/$/, ""));
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin is not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

//require routes
const authRouter = require("./routes/auth.routes");
const postRouter = require("./routes/post.routes");
const userRouter = require("./routes/user.routes");
//use routes
app.use("/api/auth", authRouter);
app.use("/api/post", postRouter);
app.use("/api/user", userRouter);

module.exports = app;
