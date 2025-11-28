import "dotenv/config.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import "./configs/cloudinary.config.js";
import adminRoutes from "./routes/admin/index.js";
import clientRoutes from "./routes/client/index.js";
import { connectDB, getMongoState, disconnectDB } from "./database/mongodb.connect.js";
import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/error.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS
const rawOrigins = process.env.CORS_ORIGINS || "http://localhost:5175";
const origins = rawOrigins.split(",").map(s => s.trim()).filter(Boolean);

app.use(
    cors({
        origin: function (origin, callback) {
            // Cho phép gọi từ Postman / server khác (không có header Origin)
            if (!origin) return callback(null, true);

            if (origins.includes(origin)) {
                return callback(null, true);
            }

            console.log("[CORS] blocked origin:", origin);
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);


// Logger
app.use(morgan("dev"));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie
app.use(cookieParser());

// Static (nếu bạn có thư mục upload)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check
app.get("/health", (_req, res) => {
    res.json({
        ok: true,
        env: process.env.NODE_ENV || "development",
        dbState: getMongoState(),
    });
});

// Mount routes
app.use("/api/admin", adminRoutes);
app.use("/api/client", clientRoutes);

// 404 + error handler
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT || 3000);

// Đợi DB kết nối rồi mới mở cổng
const start = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`[server] listening on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("[server] failed to start:", err);
        process.exit(1);
    }
};
start();

// Tắt máy
process.on("SIGINT", async () => {
    console.log("\n[server] shutting down...");
    await disconnectDB().catch(() => { });
    process.exit(0);
});
process.on("unhandledRejection", (r) => console.error("[unhandledRejection]", r));
process.on("uncaughtException", (e) => console.error("[uncaughtException]", e));
