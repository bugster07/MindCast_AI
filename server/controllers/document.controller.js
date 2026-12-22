
import { randomUUID } from "node:crypto";

import { extractDocumentText } from "../services/document.service.js";
import { generateDocumentEmbeddings } from "../services/embedding.service.js";
import { storeVectors } from "../services/vector.service.js";
import chunkText from "../utils/chunkText.js";

// Common RAG ingestion function
const processContent = async ({ text, title, source }) => {
  const cleanedText = text.trim();

  if (!cleanedText) {
    throw new Error("No readable content found.");
  }

  const chunks = chunkText(cleanedText);

  if (!chunks.length) {
    throw new Error("Unable to create document chunks.");
  }

  const documentId = randomUUID();

  const embeddings = await generateDocumentEmbeddings(
    chunks,
    title
  );

  await storeVectors({
    documentId,
    title,
    source,
    chunks,
    embeddings,
  });

  return {
    documentId,
    title,
    totalCharacters: cleanedText.length,
    totalChunks: chunks.length,
  };
};

// Upload document
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a document.",
      });
    }

    const extractedText = await extractDocumentText(req.file);

    const data = await processContent({
      text: extractedText,
      title: req.file.originalname,
      source: "file",
    });

    return res.status(201).json({
      success: true,
      message: "Document uploaded and indexed successfully.",
      data: {
        ...data,
        fileName: req.file.originalname,
      },
    });
  } catch (error) {
    console.error("Document upload error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Ingest pasted text
export const ingestText = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid text content.",
      });
    }

    const data = await processContent({
      text: content,
      title: "Pasted Learning Notes",
      source: "text",
    });

    return res.status(201).json({
      success: true,
      message: "Text indexed successfully.",
      data,
    });
  } catch (error) {
    console.error("Text ingestion error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
