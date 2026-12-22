
import { generateChatResponse } from "../services/chat.service.js";

export const askMindCast = async (req, res) => {
  try {
    const { question, documentId, history = [] } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your question.",
      });
    }

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required.",
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "History must be an array.",
      });
    }

    const result = await generateChatResponse({
      question,
      documentId,
      history,
    });

    return res.status(200).json({
      success: true,
      message: "Answer generated successfully.",
      data: result,
    });

  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to generate answer.",
    });
  }
};
