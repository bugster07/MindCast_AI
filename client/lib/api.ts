
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, options);

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong");
  }

  return data.data;
}

// Upload PDF, DOCX, TXT
export const uploadDocument = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  return request("/api/documents/upload", {
    method: "POST",
    body: formData,
  });
};


// Process pasted text and store it in ChromaDB
export const ingestText = async (content: string) => {
  return request("/api/documents/text", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
  });
};


// Process YouTube video
export const processYouTube = async (url: string) => {
  return request("/api/youtube/process", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
};

// Generate summary
export const generateSummary = async (documentId: string) => {
  return request("/api/ai/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documentId }),
  });
};

// Generate key points
export const generateKeyPoints = async (documentId: string) => {
  return request("/api/ai/key-points", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documentId }),
  });
};

// Ask MindCast
export const askMindCast = async (
  documentId: string,
  question: string,
  history: { role: string; content: string }[] = []
) => {
  return request("/api/chat/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documentId, question, history }),
  });
};

// Generate audio narration script
export const generateAudioScript = async (documentId: string) => {
  return request("/api/ai/audio-script", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documentId }),
  });
};
