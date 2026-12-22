
import groq from "../config/groq.js";
import { getDocumentChunks } from "./vector.service.js";

export const generateAudioScript = async (documentId) => {
  const chunks = await getDocumentChunks(documentId);

  if (!chunks.length) {
    throw new Error("No document found.");
  }

  const content = chunks
    .map((chunk) => chunk.content)
    .join("\n\n");

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,
    messages: [
      {
        role: "system",
        content: `
You are MindCast AI, an educational audio narrator.

Convert the provided document into a natural spoken learning script.

Instructions:
- Explain concepts in simple language.
- Use a conversational teaching style.
- Include important definitions and examples from the source.
- Avoid markdown, tables and special symbols.
- Do not invent facts.
- Keep the explanation structured and easy to follow.
`,
      },
      {
        role: "user",
        content: `DOCUMENT:\n${content}`,
      },
    ],
    temperature: 0.5,
  });

  const narrationText =
    response.choices?.[0]?.message?.content;

  if (!narrationText) {
    throw new Error("Audio script generation failed.");
  }

  return {
    title: "MindCast Audio Lesson",
    narrationText,
    totalCharacters: narrationText.length,
  };
};
