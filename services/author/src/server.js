import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import {v2 as cloudinary} from "cloudinary";
import { initDB } from "./database/initDB.js";
import {connectRabbitMQ} from "./config/rabbitMQ.js"
import authorRoutes from "./routes/author.route.js"

dotenv.config();
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const app = express();
app.use(express.json());
app.use(cors());

const port = process.env.PORT || 5001;
connectRabbitMQ();
app.use("/api/v1",authorRoutes);
initDB().then(() => {
    app.listen(port, () => {
        console.log(`Server is Running on http://localhost:${port}`)
    })
})