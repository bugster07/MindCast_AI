
import express from "express";

import upload from "../middleware/upload.middleware.js";

import {
  uploadDocument,
  ingestText,
} from "../controllers/document.controller.js";

const router = express.Router();

router.post("/upload", upload.single("file"), uploadDocument);

router.post("/text", ingestText);

export default router;
