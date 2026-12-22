
import { processYouTubeVideo } from "../services/youtube.service.js";

export const uploadYouTubeVideo = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url?.trim()) {
      return res.status(400).json({
        success: false,
        message: "YouTube URL is required.",
      });
    }

    const result = await processYouTubeVideo(url);

    return res.status(201).json({
      success: true,
      message: "YouTube video processed successfully.",
      data: result,
    });

  } catch (error) {
    console.error("YouTube processing error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "YouTube processing failed.",
    });
  }
};
