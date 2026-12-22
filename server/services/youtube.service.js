
import { fetchTranscript } from "youtube-transcript";
import { randomUUID } from "node:crypto";

import chunkText from "../utils/chunkText.js";
import { generateDocumentEmbeddings } from "./embedding.service.js";
import { storeVectors } from "./vector.service.js";

const extractVideoId = (url) => {
  let parsedUrl;

  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error("Invalid YouTube URL.");
  }

  const host = parsedUrl.hostname.toLowerCase();
  let videoId = null;

  if (host === "youtu.be") {
    videoId = parsedUrl.pathname.split("/")[1];
  } else if (
    ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)
  ) {
    videoId = parsedUrl.searchParams.get("v");

    if (!videoId) {
      const match = parsedUrl.pathname.match(
        /^\/(?:shorts|embed)\/([^/]+)/
      );

      videoId = match?.[1];
    }
  } else {
    throw new Error("Only YouTube URLs are supported.");
  }

  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    throw new Error("Invalid YouTube video ID.");
  }

  return videoId;
};

export const processYouTubeVideo = async (url) => {
  const videoId = extractVideoId(url);

  // Fetch transcript
  const transcript = await fetchTranscript(videoId);

  if (!transcript?.length) {
    throw new Error("Transcript is not available for this video.");
  }

  // Extract transcript text
  const transcriptText = transcript
    .map((item) => item.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!transcriptText) {
    throw new Error("Empty video transcript.");
  }

  // Generate chunks
  const chunks = chunkText(transcriptText);

  // Generate document ID
  const documentId = randomUUID();

  // Generate embeddings
  const embeddings = await generateDocumentEmbeddings(
    chunks,
    `YouTube Video ${videoId}`
  );

  // Store in ChromaDB
  await storeVectors({
    documentId,
    title: `YouTube Video - ${videoId}`,
    source: "youtube",
    chunks,
    embeddings,
  });

  return {
    documentId,
    videoId,
    totalChunks: chunks.length,
    totalCharacters: transcriptText.length,
  };
};
