# 🧠 MindCast AI

### Transform Documents, Videos & Notes into Knowledge

MindCast AI is an AI-powered learning assistant that transforms documents, YouTube videos, and personal notes into interactive learning experiences using Large Language Models (LLMs) and Retrieval-Augmented Generation (RAG).

It helps users understand complex topics, generate summaries, extract important key points, and interact with their learning materials through an AI-powered chat interface.

---

## ✨ Features

- **Document Upload:** Upload PDF, DOCX, and TXT files.
- **Text Ingestion:** Paste notes and convert them into searchable knowledge.
- **YouTube Integration:** Extract video transcripts and process their content.
- **AI Summarization:** Generate structured summaries of uploaded content.
- **Key Points Extraction:** Automatically identify important concepts and definitions.
- **AI-Powered Chat:** Ask questions and receive context-aware answers based on uploaded documents.
- **Audio Learning:** Generate natural narration scripts and listen using browser speech synthesis.
- **RAG Pipeline:** Retrieve relevant document chunks to generate context-grounded responses.

---

## 🛠️ Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- React Icons

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- Multer

### AI & Machine Learning
- **Groq API:** Chat, summaries, key points, and audio narration scripts.
- **Gemini Embeddings:** Document and query embeddings.
- **RAG:** Retrieval-Augmented Generation.

### Vector Database
- ChromaDB

### Document Processing
- pdf-parse
- Mammoth
- YouTube Transcript

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
           Next.js Frontend
                   |
                   v
          Node.js + Express
                   |
          -------------------
          |                 |
          v                 v
    Document Input      YouTube Input
          |                 |
          ---------+---------
                   |
                   v
          Text Extraction
                   |
                   v
           Text Chunking
                   |
                   v
          Gemini Embeddings
                   |
                   v
               ChromaDB
                   |
                   v
          Relevant Retrieval
                   |
                   v
               Groq API
                   |
          -------------------
          |        |        |
          v        v        v
        Chat    Summary   Key Points
                   |
                   v
             Audio Script
```

---

## 📂 Project Structure

```text
mindcast-ai/
│
├── client/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── public/
│
├── server/
│   ├── config/
│   │   ├── chroma.js
│   │   ├── gemini.js
│   │   └── groq.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   │   ├── audio.service.js
│   │   ├── chat.service.js
│   │   ├── document.service.js
│   │   ├── embedding.service.js
│   │   ├── keypoints.service.js
│   │   ├── retrieval.service.js
│   │   ├── summary.service.js
│   │   ├── vector.service.js
│   │   └── youtube.service.js
│   │
│   ├── utils/
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd mindcast-ai
```

### 2. Setup Backend

```bash
cd server
npm install
npm install groq-sdk
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory:

```env
PORT=5000

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

GEMINI_API_KEY=your_gemini_api_key

CHROMA_URL=http://localhost:8000
CLIENT_URL=http://localhost:3000
```

Keep your API keys private. Never commit your `.env` file.

### 4. Start ChromaDB

Install ChromaDB using Python:

```bash
pip install chromadb
```

Start the vector database:

```bash
chroma run --host localhost --port 8000
```

Keep this terminal running.

### 5. Start Backend Server

Open another terminal:

```bash
cd server
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 6. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:3000`

---

## 🔄 How RAG Works in MindCast AI

MindCast AI uses Retrieval-Augmented Generation to provide document-based answers.

1. User uploads a document or provides learning material.
2. Document content is extracted.
3. Extracted content is divided into smaller chunks.
4. Gemini generates vector embeddings for each chunk.
5. Embeddings are stored in ChromaDB.
6. When a user asks a question, the question is converted into an embedding.
7. ChromaDB retrieves the most relevant document chunks.
8. Retrieved context is sent to Groq.
9. Groq generates an answer based on the retrieved information.

This approach helps the assistant answer questions using the user's uploaded learning material.

---

## 🔑 API Responsibilities

| Provider | Responsibility |
|---|---|
| Groq | AI chat, summaries, key points, narration scripts |
| Gemini | Document and query embeddings |
| ChromaDB | Vector storage and similarity search |

---

## 🚀 Future Enhancements

- Interactive AI-generated quizzes.
- Automatic flashcard generation.
- Personalized learning recommendations.
- Multilingual learning support.
- Advanced audio learning and podcast generation.
- Learning progress dashboard.
- Source citations and improved retrieval transparency.

---

## 🎯 Project Objective

The goal of MindCast AI is to make learning more interactive, personalized, and accessible by converting static learning materials into intelligent, AI-powered learning experiences.

---

## 👩‍💻 Author

**Shikha Gupta**

B.Tech – Computer Science & Engineering

---

⭐ If you find MindCast AI interesting, consider giving this repository a star!