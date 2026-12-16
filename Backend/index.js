import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import connectDB from "./utils/db.js";
import { verifyMailer } from "./utils/mailer.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";

dotenv.config({});
const app = express();

// Middleware
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

app.use(cors(corsOptions));

const PORT = process.env.PORT || 5011;

// Serve local upload fallback directory
app.use("/uploads", express.static(path.resolve("uploads")));

// Health endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "job-hunt-backend" });
});

// APIs
app.use("/api/user", userRoute);
app.use("/api/company", companyRoute);
app.use("/api/job", jobRoute);
app.use("/api/application", applicationRoute);

// Global Multer / Express error handler
app.use((err, req, res, next) => {
  console.error("Unhandled Express Error:", err.message);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "Uploaded file exceeds 5 MB size limit.",
      success: false,
    });
  }
  return res.status(err.status || 400).json({
    message: err.message || "Bad request",
    success: false,
  });
});

// ----------Code for deployment--------------
if (process.env.NODE_ENV === "production") {
  const dirpath = path.resolve();
  app.use(express.static("./Frontend/dist"));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(dirpath, "./Frontend/dist", "index.html"));
  });
}

app.listen(PORT, () => {
  connectDB();
  verifyMailer()
    .then(() => console.log("Gmail SMTP server is ready to send emails"))
    .catch((err) => console.warn("Gmail SMTP verification warning:", err.message));
  console.log(`Server is running on port ${PORT}`);
});
