
import groq from "../config/groq.js";
import { getDocumentChunks } from "./vector.service.js";

const MODEL = process.env.GROQ_MODEL;

export const generateSummary = async (documentId) => {
  // Step 1: Get all document chunks
  const chunks = await getDocumentChunks(documentId);

  if (!chunks.length) {
    throw new Error("No document found. Please upload a document first.");
  }

  // Step 2: Divide chunks into batches
  const batchSize = 8;
  const partialSummaries = [];

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const context = batch
      .map((chunk) => chunk.content)
      .join("\n\n");

    // Step 3: Generate partial summary using Groq
    const response = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `
You are MindCast AI, an educational assistant.

Summarize the following document content accurately.

Rules:
- Preserve important concepts and definitions.
- Use simple and clear language.
- Do not add information that is not in the content.
- Avoid unnecessary repetition.
`,
        },
        {
          role: "user",
          content: `DOCUMENT CONTENT:\n${context}`,
        },
      ],
      temperature: 0.3,
    });

    const summary = response.choices?.[0]?.message?.content;

    if (!summary) {
      throw new Error("Failed to generate document summary.");
    }

    partialSummaries.push(summary);
  }

  // Step 4: Combine partial summaries using Groq
  const finalResponse = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: `
You are MindCast AI, an educational assistant.

Create one well-structured summary from the provided partial summaries.

Use:
- A suitable heading
- Short paragraphs
- Important concepts
- Clear and simple language

Do not introduce facts that are not present in the summaries.
`,
      },
      {
        role: "user",
        content: `PARTIAL SUMMARIES:\n${partialSummaries.join("\n\n")}`,
      },
    ],
    temperature: 0.3,
  });

  const finalSummary =
    finalResponse.choices?.[0]?.message?.content;

  if (!finalSummary) {
    throw new Error("Final summary generation failed.");
  }

  return {
    summary: finalSummary,
    totalChunks: chunks.length,
  };
};
