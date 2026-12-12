import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./db.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });
const app = express();
const PORT = Number(process.env.PORT || 5001);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : true,
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, service: "kairoedge-ojt-api", db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);

// Serve built React client in production
const clientDist = path.resolve(__dirname, "../../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Ensure ojt_registrations columns accept minimal 4-field submissions even on older schemas
pool
  .query(
    "ALTER TABLE ojt_registrations MODIFY COLUMN preferred_mode VARCHAR(80) NOT NULL DEFAULT 'Ahilyanagar IT Branch', MODIFY COLUMN college_name VARCHAR(220) NOT NULL DEFAULT '', MODIFY COLUMN degree VARCHAR(120) NOT NULL DEFAULT '', MODIFY COLUMN branch VARCHAR(120) NOT NULL DEFAULT '', MODIFY COLUMN academic_year VARCHAR(60) NOT NULL DEFAULT ''"
  )
  .catch(() => {});

app.listen(PORT, () => {
  console.log(`KairoEdge OJT API running at http://127.0.0.1:${PORT}`);
});
