import errorHandler from "../utils/errorHandler.js";
import axios from "axios";
import { oauth2Client } from "../utils/googleConfig.js";
import { isAuth } from "../middlewares/auth.middleware.js";
import  User from "../models/user.model.js";
import getBuffer from "../utils/imageBuffer.js";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";

// ========== LOGIN ==========
export const login = errorHandler(async (req, res) => {
    const { code } = req.body;

    if (!code) {
        return res.status(400).json({ success: false, message: "Authorization code required" });
    }

    const googleRes = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(googleRes.tokens);

    const userRes = await axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`
    );

    const { email, name, picture } = userRes.data;

    let user = await User.findOne({ email });
    if (!user) {
        user = await User.create({
            name,
            email,
            image: picture,
        });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: "5d",
    });

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: { token, user },
    });
});

// ========== FETCH LOGGED-IN PROFILE ==========
export const fetchProfile = [
    isAuth,
    errorHandler(async (req, res) => {
        res.json({
            success: true,
            user: req.user,
        });
    }),
];

// ========== FETCH USER BY ID ==========
export const fetchUserProfile = errorHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "No user found with this ID",
        });
    }

    res.json({ success: true, user });
});

// ========== UPDATE USER ==========
export const updateUser = [
    isAuth,
    errorHandler(async (req, res) => {
        const { name, instagram, facebook, linkedin, bio } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            { name, instagram, facebook, linkedin, bio },
            { new: true }
        ).select("-password");

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "5d",
        });

        res.json({
            success: true,
            message: "User updated successfully",
            data: { token, user },
        });
    }),
];

// ========== UPDATE PROFILE PICTURE ==========
export const updateProfilePic = [
    isAuth,
    errorHandler(async (req, res) => {
        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "No file to upload",
            });
        }

        const fileBuffer = getBuffer(file);
        if (!fileBuffer || !fileBuffer.content) {
            return res.status(400).json({
                success: false,
                message: "Failed to generate buffer",
            });
        }

        const cloud = await cloudinary.uploader.upload(fileBuffer.content, {
            folder: "blogs",
        });

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            { image: cloud.secure_url },
            { new: true }
        ).select("-password");

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "5d",
        });

        res.json({
            success: true,
            message: "User profile picture updated successfully",
            data: { token, user },
        });
    }),
];
