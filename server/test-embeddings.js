
import {
  generateDocumentEmbeddings,
  generateQueryEmbedding,
} from "./services/embedding.service.js";

const test = async () => {
  try {
    const chunks = [
      "An operating system manages computer hardware.",
      "Deadlock occurs when processes wait indefinitely for resources.",
    ];

    const documentVectors = await generateDocumentEmbeddings(
      chunks,
      "Operating System Notes"
    );

    console.log("Document vectors:", documentVectors.length);
    console.log("Vector dimensions:", documentVectors[0].length);

    const queryVector = await generateQueryEmbedding(
      "What is deadlock?"
    );

    console.log("Query vector dimensions:", queryVector.length);

    console.log("Embedding test successful!");

  } catch (error) {
    console.error("Embedding test failed:", error.message);
  }
};

test();
