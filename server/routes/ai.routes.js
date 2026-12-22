
import express from "express";

import {
  getSummary,
  getKeyPoints,
} from "../controllers/ai.controller.js";

import { getAudioScript } from "../controllers/audio.controller.js";

const router = express.Router();

// Generate document summary using RAG
router.post("/summary", getSummary);

// Extract important points using RAG
router.post("/key-points", getKeyPoints);

// Generate audio narration script
router.post("/audio-script", getAudioScript);

export default router;
