import express from "express";
import { fetchProfile, fetchUserProfile, login, updateProfilePic, updateUser } from "../controllers/user.controller.js";
import { isAuth } from "../middlewares/auth.middleware.js";
import uploadFile from "../utils/multer.js";

const router = express.Router();

router.post("/login",login);
router.get("/me",isAuth,fetchProfile);
router.get("/user/:id",fetchUserProfile);
router.post("/user/update",isAuth,updateUser);
router.post("/user/update/pic",isAuth,uploadFile,updateProfilePic);
export default router;