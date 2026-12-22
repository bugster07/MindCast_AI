
import { ChromaClient } from "chromadb";

const chroma = new ChromaClient({
  host: "localhost",
  port: 8000,
  ssl: false,
});

export const getCollection = async () => {
  return await chroma.getOrCreateCollection({
    name: "mindcast_documents",
    metadata: {
      "hnsw:space": "cosine",
    },
    embeddingFunction: null,
  });
};

export default chroma;
