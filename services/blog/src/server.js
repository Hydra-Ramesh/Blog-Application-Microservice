import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { startCacheConsumer } from "./utils/consumerCaching.js";
import { connectRedis } from "./config/redis.js";
import blogRoutes from "./routes/blog.route.js"

dotenv.config();
const port = process.env.PORT || 5002;

const app = express();
app.use(express.json());
app.use(cors());

startCacheConsumer();

connectRedis();

app.use("/api/v1",blogRoutes);

app.listen(port, ()=>{
    console.log(`Server is Running on http://localhost:${port}`);
})