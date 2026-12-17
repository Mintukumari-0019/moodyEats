import 'dotenv/config';
import dns from "dns";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from 'cors';
import mongoose from "mongoose";
import multer from "multer";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRoute.js";
import foodRouter from "./routes/foodRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";

if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder("ipv4first");
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

// app config
const app = express();
const port = process.env.PORT || 4000;

// middlewares
app.use(express.json());
app.use(cors());

// ensure database is connected before handling API requests
app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "Database connection is not available. Please ensure MongoDB is running."
    });
  }
  next();
});

// api endpoints
app.use("/api/user", userRouter);
app.use("/api/food", foodRouter);
app.use("/images", express.static(uploadsDir));
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
  res.send("MoodyEats API is running smoothly!");
});

// global error handling
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE"
      ? "Image file is too large. Maximum allowed size is 5MB."
      : err.message;
    return res.status(400).json({ success: false, message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON payload" });
  }
  res.status(err.statusCode || err.status || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

// connect to MongoDB first, then start server
connectDB()
  .then(() => {
    app.listen(port, () => console.log(`MoodyEats Server started on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error("Failed to start server due to MongoDB connection failure:", err.message);
    process.exit(1);
  });
