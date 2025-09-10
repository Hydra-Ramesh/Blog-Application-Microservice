import jwt from "jsonwebtoken";
import  User  from "../models/user.model.js";

export const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login - No auth header",
            });
        }

        const token = authHeader.split(" ")[1];
        const decodeValue = jwt.verify(token, process.env.JWT_SECRET);

        if (!decodeValue || !decodeValue.id) {
            return res.status(401).json({
                message: "Invalid token",
            });
        }

        // Fetch user from DB
        const user = await User.findById(decodeValue.id).select("-password");
        if (!user) {
            return res.status(401).json({
                message: "User not found",
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.log("JWT Verification Error: ", error);
        res.status(401).json({
            message: "Please login - JWT error",
        });
    }
};
