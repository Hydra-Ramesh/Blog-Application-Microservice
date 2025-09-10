import express from "express";
import {isAuth} from "../middlewares/auth.middleware.js";
import { addComment, deleteComment, getAllBlogs, getSavedBlog, getSingleBlog, saveBlog } from "../controllers/blog.controller.js";

const router = express.Router();

router.get("/blog/all",getAllBlogs);
router.get("/blog/:id",getSingleBlog);
router.post("/comment/:id",isAuth,addComment);
router.get("/blog/saved/all",isAuth,getSavedBlog);
router.delete("/comment/:commentid",isAuth,deleteComment);
router.post("/save/:blogid",isAuth,saveBlog);

export default router