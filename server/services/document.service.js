
import { createRequire } from "node:module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export const extractDocumentText = async (file) => {
  if (!file || !file.buffer) {
    throw new Error("No document uploaded.");
  }

  const extension = file.originalname
    .split(".")
    .pop()
    .toLowerCase();

  let extractedText = "";

  if (extension === "pdf") {
    const result = await pdfParse(file.buffer);
    extractedText = result.text;
  } else if (extension === "docx") {
    const result = await mammoth.extractRawText({
      buffer: file.buffer,
    });

    extractedText = result.value;
  } else if (extension === "txt") {
    extractedText = file.buffer.toString("utf-8");
  } else {
    throw new Error("Unsupported document format.");
  }

  if (!extractedText.trim()) {
    throw new Error("No readable text found in document.");
  }

  return extractedText.trim();
};
