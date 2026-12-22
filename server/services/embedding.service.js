
import ai from "../config/gemini.js";

const EMBEDDING_MODEL = "gemini-embedding-001";

// Generate embeddings for document chunks
export const generateDocumentEmbeddings = async (
  chunks,
  title = "MindCast Document"
) => {
  if (!chunks || chunks.length === 0) {
    throw new Error("No text chunks provided.");
  }

  const batchSize = 50;
  const allEmbeddings = [];

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: batch,
      config: {
        taskType: "RETRIEVAL_DOCUMENT",
        title,
      },
    });

    const embeddings = response.embeddings?.map(
      (item) => item.values
    );

    if (!embeddings || embeddings.length !== batch.length) {
      throw new Error("Document embedding generation failed.");
    }

    allEmbeddings.push(...embeddings);
  }

  return allEmbeddings;
};

// Generate embedding for user's question
export const generateQueryEmbedding = async (query) => {
  if (!query?.trim()) {
    throw new Error("Query cannot be empty.");
  }

  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: query,
    config: {
      taskType: "RETRIEVAL_QUERY",
    },
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding) {
    throw new Error("Query embedding generation failed.");
  }

  return embedding;
};
