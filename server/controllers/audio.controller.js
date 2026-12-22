
import { generateAudioScript } from "../services/audio.service.js";

export const getAudioScript = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required.",
      });
    }

    const result = await generateAudioScript(documentId);

    return res.status(200).json({
      success: true,
      message: "Audio script generated successfully.",
      data: result,
    });

  } catch (error) {
    console.error("Audio script error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Audio generation failed.",
    });
  }
};
