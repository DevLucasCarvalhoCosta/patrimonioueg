import "reflect-metadata";
import express from "express";
import path from "path";
import cors from "cors";
import { AppDataSource } from "./config/database";
import authRoutes from "./routes/authRoutes";
import protectedRoutes from "./routes/protectedRoutes";
import publicRoutes from "./routes/publicRoutes";
import importacaoLoteRoutes from "./routes/importacaoLoteRoutes";
import { CONFIG } from "./config/env";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";

const app = express();

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

const UPLOAD_DIR = CONFIG.UPLOAD_DIR || path.resolve(process.cwd(), "uploads");
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "PatrimônioUEG API" });
});

app.get("/healthz", (_req, res) => {
  res.json({ ok: true, env: CONFIG.NODE_ENV });
});

app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api", publicRoutes);
app.use("/api", protectedRoutes);
app.use("/api", importacaoLoteRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

AppDataSource.initialize()
  .then(() => {
    console.log("Database connected");
    app.listen(CONFIG.PORT, () => {
      console.log(`Server running on port ${CONFIG.PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
  });
