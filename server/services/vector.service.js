
import { getCollection } from "../config/chroma.js";

export const storeVectors = async ({
  documentId,
  title,
  source,
  chunks,
  embeddings,
}) => {
  if (chunks.length !== embeddings.length) {
    throw new Error("Chunks and embeddings count mismatch.");
  }

  const collection = await getCollection();

  const ids = chunks.map(
    (_, index) => `${documentId}_${index}`
  );

  const metadatas = chunks.map((_, index) => ({
    documentId,
    title,
    source,
    chunkIndex: index,
  }));

  await collection.add({
    ids,
    documents: chunks,
    embeddings,
    metadatas,
  });

  return {
    documentId,
    totalChunks: chunks.length,
  };
};


export const getDocumentChunks = async (documentId) => {
  if (!documentId) {
    throw new Error("Document ID is required.");
  }

  const collection = await getCollection();

  const result = await collection.get({
    where: {
      documentId,
    },
    include: ["documents", "metadatas"],
  });

  const documents = result.documents || [];
  const metadatas = result.metadatas || [];

  const chunks = documents.map((content, index) => ({
    content,
    metadata: metadatas[index],
  }));

  // Preserve original document order
  chunks.sort(
    (a, b) =>
      (a.metadata?.chunkIndex ?? 0) -
      (b.metadata?.chunkIndex ?? 0)
  );

  return chunks;
};
