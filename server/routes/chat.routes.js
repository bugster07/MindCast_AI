
import express from "express";
import { askMindCast } from "../controllers/chat.controller.js";

const router = express.Router();

router.post("/ask", askMindCast);

export default router;
