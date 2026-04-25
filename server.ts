import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  // AI Generation Route
  app.post("/api/generate", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) return res.status(400).json({ error: "Prompt is required" });

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const systemPrompt = `
        You are an expert web designer. Generate a website structure in JSON format based on the user's prompt.
        Return a JSON object with this exact shape:
        {
          "name": "Site Name",
          "theme": {
            "primaryColor": "#hex",
            "fontFamily": "Inter | Space Grotesk | Outfit", // Choose one
            "mode": "dark | light"
          },
          "pages": [
            {
              "name": "Home",
              "slug": "/",
              "sections": [
                {
                  "type": "hero",
                  "content": { "title": "...", "subtitle": "...", "cta": "..." }
                },
                {
                  "type": "features",
                  "content": { "items": [{ "title": "...", "description": "...", "icon": "Check | Zap | Shield" }] }
                },
                // Add more: pricing, testimonials, footer
              ]
            }
          ]
        }
        Respond ONLY with the JSON. No markdown backticks.
      `;

      const result = await model.generateContent([systemPrompt, prompt]);
      const response = await result.response;
      const text = response.text();
      
      // Clean up text in case Gemini adds backticks
      const cleanedJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const websiteData = JSON.parse(cleanedJson);

      res.json(websiteData);
    } catch (error) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: "Failed to generate website" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
