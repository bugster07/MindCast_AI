
import { generateSummary } from "../services/summary.service.js";
import { generateKeyPoints } from "../services/keypoints.service.js";

export const getSummary = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required.",
      });
    }

    const result = await generateSummary(documentId);

    return res.status(200).json({
      success: true,
      message: "Summary generated successfully.",
      data: result,
    });

  } catch (error) {
    console.error("Summary error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getKeyPoints = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required.",
      });
    }

    const result = await generateKeyPoints(documentId);

    return res.status(200).json({
      success: true,
      message: "Key points generated successfully.",
      data: result,
    });

  } catch (error) {
    console.error("Key points error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
