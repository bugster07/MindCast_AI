
import express from "express";
import ai from "../config/gemini.js";

const router = express.Router();

const MODEL = "gemini-3.8-flash";

// Generate Summary
router.post("/test", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required.",
      });
    }

    const response = await ai.interactions.create({
      model: MODEL,
      input: prompt,
    });

    return res.status(200).json({
      success: true,
      reply: response.output_text,
    });

  } catch (error) {
    console.error("Summary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate summary.",
    });
  }
});

// Generate Key Points
router.post("/key-points", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Content is required.",
      });
    }

    const prompt = `
Analyze the following learning material and extract
its 8-10 most important key points.

Instructions:
1. Identify the most important concepts.
2. Keep each point short and clear.
3. Include important definitions.
4. Use simple language.
5. Avoid unnecessary explanations.
6. Format the response as a numbered list.

Learning Material:
${content}
`;

    const response = await ai.interactions.create({
      model: MODEL,
      input: prompt,
    });

    return res.status(200).json({
      success: true,
      reply: response.output_text,
    });

  } catch (error) {
    console.error("Key Points Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate key points.",
    });
  }
});

export default router;
