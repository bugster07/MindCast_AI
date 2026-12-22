
import { getCollection } from "../config/chroma.js";
import { generateQueryEmbedding } from "./embedding.service.js";

export const retrieveRelevantChunks = async ({
  query,
  documentId,
  topK = 5,
}) => {
  if (!query?.trim()) {
    throw new Error("Search query is required.");
  }

  const collection = await getCollection();

  const queryEmbedding = await generateQueryEmbedding(query);

  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: topK,
    where: {
      documentId,
    },
    include: ["documents", "metadatas", "distances"],
  });

  const documents = results.documents?.[0] || [];
  const metadatas = results.metadatas?.[0] || [];
  const distances = results.distances?.[0] || [];

  return documents.map((content, index) => ({
    content,
    metadata: metadatas[index],
    distance: distances[index],
  }));
};
