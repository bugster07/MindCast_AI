
import express from "express";
import { uploadYouTubeVideo } from "../controllers/youtube.controller.js";

const router = express.Router();

router.post("/process", uploadYouTubeVideo);

export default router;
