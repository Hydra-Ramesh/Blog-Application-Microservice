import { GoogleGenAI } from "@google/genai";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

// ✅ For simple text-based corrections (title, description, summaries, etc.)
export async function generateText(prompt, model = "gemini-2.0-flash") {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  if (!response.text) {
    throw new Error("AI response is empty");
  }

  return cleanText(response.text);
}

// ✅ For HTML content correction (blogs with formatting)
export async function generateHtml(prompt, model = "gemini-1.5-pro") {
  const ai = new GoogleGenerativeAI(apiKey);
  const genModel = ai.getGenerativeModel({ model });

  const result = await genModel.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });

  const responseText = await result.response.text();

  return cleanHtml(responseText);
}

// ======================= HELPERS =======================
function cleanText(raw) {
  return raw
    .replace(/\*\*/g, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[*_`~]/g, "")
    .trim();
}

function cleanHtml(raw) {
  return raw
    .replace(/^(html|```html|```)\n?/i, "")
    .replace(/```$/i, "")
    .replace(/\*\*/g, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[*_`~]/g, "")
    .trim();
}