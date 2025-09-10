import dotenv from "dotenv";
dotenv.config();
import Redis from "ioredis";

export const redisClient = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

export const connectRedis = async () => {
    try {
        // ioredis connects automatically on instantiation
        await redisClient.ping();
        console.log("✅ Connected to Redis");
    } catch (error) {
        console.error("❌ Redis Connection Error:", error);
        process.exit(1);
    }
};
