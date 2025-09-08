import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import userRouter from "./routes/user.route.js";
dotenv.config();

const port = process.env.PORT || 5000;
connectDB();
const app = express();
app.use("/api/v1",userRouter);

app.listen(port, ()=>{
    console.log(`Server is Running on http://localhost:${port}`)
})