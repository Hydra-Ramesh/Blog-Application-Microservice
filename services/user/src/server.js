import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "./database/db.js";
import userRouter from "./routes/user.route.js";

dotenv.config();

// Cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const port = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to DB
        await connectDB();

        const app = express();

        // --- FIXED CORS ---
        app.use(
            cors({
                origin: "http://localhost:3000", // frontend URL
                methods: ["GET", "POST", "PUT", "DELETE"],
                credentials: true, // allow cookies and auth headers
            })
        );
        // --- END CORS FIX ---

        // Middlewares
        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));

        // Routes
        app.use("/api/v1", userRouter);

        // Start server
        app.listen(port, () => {
            console.log(`🚀 Server running at http://localhost:${port}`);
        });
    } catch (err) {
        console.error("❌ Failed to start server:", err);
        process.exit(1);
    }
};

startServer();
