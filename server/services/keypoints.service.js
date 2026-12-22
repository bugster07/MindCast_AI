
import groq from "../config/groq.js";
import { getDocumentChunks } from "./vector.service.js";

const MODEL = process.env.GROQ_MODEL;

export const generateKeyPoints = async (documentId) => {
  // Step 1: Retrieve document chunks
  const chunks = await getDocumentChunks(documentId);

  if (!chunks.length) {
    throw new Error("No document found.");
  }

  const batchSize = 8;
  const allKeyPoints = [];

  // Step 2: Process chunks in batches
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const context = batch
      .map((chunk) => chunk.content)
      .join("\n\n");

    const response = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `
You are MindCast AI.

Extract the most important key points from the provided document content.

Rules:
- Return concise bullet points.
- Include important definitions and concepts.
- Avoid duplicate points.
- Do not add information outside the provided content.
`,
        },
        {
          role: "user",
          content: `DOCUMENT CONTENT:\n${context}`,
        },
      ],
      temperature: 0.3,
    });

    const keyPoints = response.choices?.[0]?.message?.content;

    if (!keyPoints) {
      throw new Error("Key point generation failed.");
    }

    allKeyPoints.push(keyPoints);
  }

  // Step 3: Merge duplicate points
  const finalResponse = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `
You are MindCast AI.

Combine these key point lists into one final list.

Rules:
- Remove duplicate points.
- Keep all important concepts.
- Use clear, concise bullet points.
- Do not add unsupported information.
`,
      },
      {
        role: "user",
        content: `KEY POINTS:\n${allKeyPoints.join("\n\n")}`,
      },
    ],
    temperature: 0.3,
  });

  const finalKeyPoints =
    finalResponse.choices?.[0]?.message?.content;

  if (!finalKeyPoints) {
    throw new Error("Final key point generation failed.");
  }

  return {
    keyPoints: finalKeyPoints,
    totalChunks: chunks.length,
  };
};
