import getBuffer from "../utils/imageBuffer.js";
import { sql } from "../utils/connectDB.js";
import { invalidateChacheJob } from "../config/rabbitMQ.js";
import errorHandler from "../utils/errorHandler.js";
import {v2 as cloudinary} from "cloudinary";
import { generateText, generateHtml } from "../utils/genAI.js";

// ===================== CREATE BLOG =====================
export const createBlog = errorHandler(async (req, res) => {
  const { title, description, blogcontent, category } = req.body;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: "No file to upload" });
  }

  const fileBuffer = getBuffer(file);

  if (!fileBuffer || !fileBuffer.content) {
    return res.status(400).json({ message: "Failed to generate buffer" });
  }

  const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
    folder: "blogs",
  });

  const result =
    await sql`INSERT INTO blogs (title, description, image, blogcontent, category, author) 
              VALUES (${title}, ${description}, ${cloud.secure_url}, ${blogcontent}, ${category}, ${req.user?._id}) 
              RETURNING *`;

  await invalidateChacheJob(["blogs:*"]);

  res.json({ message: "Blog Created", blog: result[0] });
});

// ===================== UPDATE BLOG =====================
export const updateBlog = errorHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, blogcontent, category } = req.body;
  const file = req.file;

  const blog = await sql`SELECT * FROM blogs WHERE id = ${id}`;

  if (!blog.length) {
    return res.status(404).json({ message: "No blog with this id" });
  }

  if (blog[0].author !== req.user?._id) {
    return res.status(401).json({ message: "You are not author of this blog" });
  }

  let imageUrl = blog[0].image;

  if (file) {
    const fileBuffer = getBuffer(file);

    if (!fileBuffer || !fileBuffer.content) {
      return res.status(400).json({ message: "Failed to generate buffer" });
    }

    const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
      folder: "blogs",
    });

    imageUrl = cloud.secure_url;
  }

  const updatedBlog = await sql`UPDATE blogs SET
      title = ${title || blog[0].title},
      description = ${description || blog[0].description},
      image = ${imageUrl},
      blogcontent = ${blogcontent || blog[0].blogcontent},
      category = ${category || blog[0].category}
      WHERE id = ${id}
      RETURNING *`;

  await invalidateChacheJob(["blogs:*", `blog:${id}`]);

  res.json({ message: "Blog Updated", blog: updatedBlog[0] });
});

// ===================== DELETE BLOG =====================
export const deleteBlog = errorHandler(async (req, res) => {
  const blog = await sql`SELECT * FROM blogs WHERE id = ${req.params.id}`;

  if (!blog.length) {
    return res.status(404).json({ message: "No blog with this id" });
  }

  if (blog[0].author !== req.user?._id) {
    return res.status(401).json({ message: "You are not author of this blog" });
  }

  await sql`DELETE FROM savedblogs WHERE blogid = ${req.params.id}`;
  await sql`DELETE FROM comments WHERE blogid = ${req.params.id}`;
  await sql`DELETE FROM blogs WHERE id = ${req.params.id}`;

  await invalidateChacheJob(["blogs:*", `blog:${req.params.id}`]);

  res.json({ message: "Blog Deleted" });
});

// ===================== AI TITLE =====================
export const aiTitleResponse = errorHandler(async (req, res) => {
  const { text } = req.body;

  const prompt = `Correct the grammar of the following blog title and return only the corrected title without any additional text or symbols: "${text}"`;

  const result = await generateText(prompt);

  res.json(result);
});

// ===================== AI DESCRIPTION =====================
export const aiDescriptionResponse = errorHandler(async (req, res) => {
  const { title, description } = req.body;

  const prompt =
    description === ""
      ? `Generate only one short blog description based on this title: "${title}". 
         Response must be strictly one sentence under 30 words, with no options or extra text.`
      : `Fix the grammar in the following blog description and return only the corrected sentence: "${description}"`;

  const result = await generateText(prompt);

  res.json(result);
});

// ===================== AI BLOG CONTENT =====================
export const aiBlogResponse = errorHandler(async (req, res) => {
  const { blog } = req.body;

  if (!blog) {
    return res.status(400).json({ message: "Please provide blog" });
  }

  const prompt = `You will act as a grammar correction engine. 
  I will provide blog content in rich HTML format (from Jodit Editor). 
  Do not rewrite or add new ideas. Only fix grammar, punctuation, and spelling 
  while preserving ALL HTML tags, inline styles, images, line breaks, and structure. 
  Return the full corrected HTML string.\n\n${blog}`;

  const cleanedHtml = await generateHtml(prompt);

  res.status(200).json({ html: cleanedHtml });
});