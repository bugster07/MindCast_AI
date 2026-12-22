
import express from "express";
import cors from "cors";
import aiRoutes from "./routes/ai.routes.js";
import "dotenv/config";
import documentRoutes from "./routes/document.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import youtubeRoutes from "./routes/youtube.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/documents", documentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/youtube", youtubeRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "MindCast AI backend is running"
    });
});

app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
   
});
