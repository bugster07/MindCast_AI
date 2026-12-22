
"use client";

import { useState, type FormEvent } from "react";
import {
  FiBookOpen,
  FiYoutube,
  FiUploadCloud,
  FiFileText,
  FiHeadphones,
  FiMessageCircle,
  FiList,
  FiClock,
  FiZap,
  FiArrowRight,
  FiLoader,
  FiPlay,
  FiPause,
  FiSquare,
  FiSend,
} from "react-icons/fi";

import {
  ingestText,
  uploadDocument,
  processYouTube,
  generateSummary as fetchSummary,
  generateKeyPoints as fetchKeyPoints,
  askMindCast,
  generateAudioScript as fetchAudioScript,
} from "../lib/api";

type InputMode = "text" | "video" | "file";
type ResultTab = "summary" | "keypoints" | "audio" | "chat";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [mode, setMode] = useState<InputMode>("text");
  const [activeTab, setActiveTab] = useState<ResultTab>("summary");

  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [documentId, setDocumentId] = useState("");

  const [result, setResult] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [audioText, setAudioText] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sources, setSources] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [keyPointsLoading, setKeyPointsLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [error, setError] = useState("");
  const [keyPointsError, setKeyPointsError] = useState("");
  const [audioError, setAudioError] = useState("");
  const [chatError, setChatError] = useState("");

  // Stop browser narration
  const stopAudio = () => {
    if (typeof window !== "undefined") {
      window.speechSynthesis.cancel();
    }

    setIsPlaying(false);
    setIsPaused(false);
  };

  // Ingest content and generate summary
  const handleGenerate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (mode === "text" && !content.trim()) {
      setError("Please enter some content first.");
      return;
    }

    if (mode === "video" && !content.trim()) {
      setError("Please enter a YouTube URL.");
      return;
    }

    if (mode === "file" && !file) {
      setError("Please select a document first.");
      return;
    }

    setLoading(true);
    stopAudio();

    setResult("");
    setKeyPoints("");
    setAudioText("");
    setMessages([]);
    setSources([]);
    setKeyPointsError("");
    setAudioError("");
    setChatError("");

    try {
      let ingestionData: any;

      // Text ingestion
      if (mode === "text") {
        ingestionData = await ingestText(content);
      }

      // YouTube ingestion
      else if (mode === "video") {
        ingestionData = await processYouTube(content.trim());
      }

      // File ingestion
      else {
        ingestionData = await uploadDocument(file!);
      }

      const newDocumentId = ingestionData.documentId;

      if (!newDocumentId) {
        throw new Error("Document ID was not received.");
      }

      setDocumentId(newDocumentId);

      // Generate summary using RAG
      const summaryData = await fetchSummary(newDocumentId);

      setResult(
        summaryData.summary || "No summary received."
      );

      setActiveTab("summary");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Generate key points
  const handleKeyPoints = async () => {
    if (!documentId) {
      setKeyPointsError("Please process your content first.");
      return;
    }

    setKeyPointsLoading(true);
    setKeyPointsError("");
    setKeyPoints("");

    try {
      const data = await fetchKeyPoints(documentId);

      setKeyPoints(
        data.keyPoints || "No key points received."
      );
    } catch (err) {
      setKeyPointsError(
        err instanceof Error
          ? err.message
          : "Unable to generate key points."
      );
    } finally {
      setKeyPointsLoading(false);
    }
  };

  // Generate audio narration
  const handleAudio = async () => {
    if (!documentId) {
      setAudioError("Please process your content first.");
      return;
    }

    setAudioLoading(true);
    setAudioError("");

    try {
      const data = await fetchAudioScript(documentId);

      setAudioText(data.narrationText || "");

      if (!data.narrationText) {
        throw new Error("No narration text received.");
      }
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : "Audio generation failed."
      );
    } finally {
      setAudioLoading(false);
    }
  };

  // Play narration
  const playAudio = () => {
    if (!audioText || !("speechSynthesis" in window)) {
      setAudioError("Browser speech synthesis is not supported.");
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(audioText);

    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setAudioError("Unable to play narration.");
    };

    window.speechSynthesis.speak(utterance);
  };

  const pauseAudio = () => {
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  // Ask MindCast
  const handleChat = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!chatInput.trim()) return;

    if (!documentId) {
      setChatError("Please process your content first.");
      return;
    }

    const question = chatInput.trim();

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(updatedMessages);
    setChatInput("");
    setChatLoading(true);
    setChatError("");

    try {
      const data = await askMindCast(
        documentId,
        question,
        messages
      );

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.answer || "No answer received.",
        },
      ]);

      setSources(data.sources || []);

    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Unable to get an answer."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const tabs = [
    { id: "summary", label: "Summary", icon: <FiBookOpen /> },
    { id: "keypoints", label: "Key Points", icon: <FiList /> },
    { id: "audio", label: "Audio", icon: <FiHeadphones /> },
    { id: "chat", label: "Ask AI", icon: <FiMessageCircle /> },
  ] as const;

  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_10%_10%,#e9ddff_0%,transparent_35%),radial-gradient(ellipse_at_90%_20%,#ffe8dc_0%,transparent_35%),linear-gradient(135deg,#faf8ff,#fffaf7,#f2efff)] text-slate-900">

      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-200">
            <FiBookOpen size={23} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight">
            MindCast <span className="text-violet-600">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2 text-sm text-violet-700 shadow-sm backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          AI Workspace
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-12 pt-12 text-center md:pt-16">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/70 px-4 py-2 text-sm font-medium text-violet-700 shadow-sm">
          <FiZap />
          Your personal learning companion
        </div>

        <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
          Turn Your Content
          <br />
          Into{" "}
          <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 bg-clip-text text-transparent">
            Knowledge.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
          Videos, documents or notes — bring your learning material
          together and let AI help you understand it better.
        </p>
      </section>

      {/* Main Workspace */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-12 lg:grid-cols-2">

        {/* Input Panel */}
        <div className="rounded-3xl border border-white/90 bg-white/80 p-6 shadow-xl shadow-violet-200/30 backdrop-blur-xl md:p-8">

          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-violet-600">
                YOUR INPUT
              </p>

              <h2 className="mt-1 text-xl font-bold">
                What are we learning today?
              </h2>
            </div>

            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <FiZap size={22} />
            </div>
          </div>

          {/* Input Selector */}
          <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl bg-slate-100/80 p-1.5">

            <button
              type="button"
              onClick={() => {
                setMode("text");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold transition ${
                mode === "text"
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <FiFileText /> Text
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("video");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold transition ${
                mode === "video"
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <FiYoutube /> Video
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("file");
                setError("");
              }}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold transition ${
                mode === "file"
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <FiUploadCloud /> File
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleGenerate}>

            {mode === "text" && (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your lecture, article, notes or any learning content here..."
                className="h-56 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-sm leading-7 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            )}

            {mode === "video" && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <FiYoutube className="text-red-500" />
                  Video source
                </div>

                <input
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste your YouTube video URL..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm outline-none focus:border-violet-400"
                />
              </div>
            )}

            {mode === "file" && (
              <label className="flex h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/40 p-5 text-center transition hover:bg-violet-50">
                <div className="mb-4 rounded-2xl bg-white p-4 text-violet-600 shadow-sm">
                  <FiUploadCloud size={30} />
                </div>

                <span className="font-semibold text-slate-800">
                  {file ? file.name : "Choose a document"}
                </span>

                <span className="mt-2 text-sm text-slate-500">
                  PDF, DOCX or TXT
                </span>

                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                />
              </label>
            )}

            {error && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <FiLoader className="animate-spin" />
                  {mode === "video"
                    ? "Processing Video..."
                    : "Generating..."}
                </>
              ) : (
                <>
                  <FiZap />
                  Generate Learning Material
                  <FiArrowRight />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Panel */}
        <div className="flex min-h-[440px] flex-col rounded-3xl border border-white/90 bg-white/80 p-6 shadow-xl shadow-violet-200/30 backdrop-blur-xl md:p-8">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-violet-600">
                YOUR RESULTS
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Learning Space
              </h2>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              AI Output
            </span>
          </div>

          {/* Result Navigation */}
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-2 rounded-lg px-1 py-3 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-white text-violet-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mt-6 flex-1">

            {!result ? (
              <div className="flex min-h-64 flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-600">
                  <FiBookOpen size={34} />
                </div>

                <h3 className="text-lg font-bold">
                  Your ideas start here
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                  Add your content and generate your first AI-powered learning material.
                </p>
              </div>

            ) : activeTab === "summary" ? (

              <div className="rounded-2xl bg-violet-50/70 p-5">
                <h3 className="mb-4 font-bold text-slate-800">
                  AI Summary
                </h3>

                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {result}
                </p>
              </div>

            ) : activeTab === "keypoints" ? (

              <div className="rounded-2xl bg-violet-50/70 p-5">

                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="font-bold text-slate-800">
                    Important Key Points
                  </h3>

                  <button
                    type="button"
                    onClick={handleKeyPoints}
                    disabled={keyPointsLoading || !documentId}
                    className="rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {keyPointsLoading
                      ? "Generating..."
                      : "Generate"}
                  </button>
                </div>

                {keyPointsLoading && (
                  <p className="flex items-center gap-2 text-sm text-violet-600">
                    <FiLoader className="animate-spin" />
                    AI is extracting important concepts...
                  </p>
                )}

                {keyPointsError && (
                  <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {keyPointsError}
                  </p>
                )}

                {keyPoints && (
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {keyPoints}
                  </p>
                )}

                {!keyPoints &&
                  !keyPointsLoading &&
                  !keyPointsError && (
                    <p className="text-sm text-slate-500">
                      Click Generate to extract important points from your content.
                    </p>
                  )}
              </div>

            ) : activeTab === "audio" ? (

              <div className="rounded-2xl bg-violet-50/70 p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-white p-3 text-violet-600">
                    <FiHeadphones size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold">
                      Audio Learning
                    </h3>
                    <p className="text-xs text-slate-500">
                      Listen to your AI-generated lesson
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAudio}
                  disabled={audioLoading || !documentId}
                  className="mb-4 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {audioLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <FiLoader className="animate-spin" />
                      Generating narration...
                    </span>
                  ) : "Generate Audio Lesson"}
                </button>

                {audioError && (
                  <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {audioError}
                  </p>
                )}

                {audioText && (
                  <>
                    <div className="mb-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={playAudio}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        <FiPlay />
                        {isPaused ? "Resume" : "Play"}
                      </button>

                      {isPlaying && (
                        <button
                          type="button"
                          onClick={pauseAudio}
                          className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-violet-700"
                        >
                          <FiPause />
                          Pause
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={stopAudio}
                        className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-700"
                      >
                        <FiSquare />
                        Stop
                      </button>
                    </div>

                    <div className="max-h-64 overflow-y-auto rounded-xl bg-white/80 p-4">
                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                        {audioText}
                      </p>
                    </div>
                  </>
                )}
              </div>

            ) : (

              <div className="flex h-full flex-col rounded-2xl bg-violet-50/70 p-4">

                <div className="mb-4 flex items-center gap-2">
                  <FiMessageCircle className="text-violet-600" />
                  <h3 className="font-bold text-slate-800">
                    Ask MindCast
                  </h3>
                </div>

                <div className="min-h-40 flex-1 space-y-3 overflow-y-auto">
                  {messages.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      Ask anything about your uploaded learning material.
                    </p>
                  )}

                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`max-w-[90%] rounded-xl p-3 text-sm leading-6 ${
                        message.role === "user"
                          ? "ml-auto bg-violet-600 text-white"
                          : "bg-white text-slate-700"
                      }`}
                    >
                      {message.content}
                    </div>
                  ))}

                  {chatLoading && (
                    <p className="flex items-center gap-2 text-sm text-violet-600">
                      <FiLoader className="animate-spin" />
                      MindCast is thinking...
                    </p>
                  )}
                </div>

                {chatError && (
                  <p className="my-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {chatError}
                  </p>
                )}

                <form
                  onSubmit={handleChat}
                  className="mt-4 flex gap-2"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="min-w-0 flex-1 rounded-xl border border-violet-100 bg-white px-4 py-3 text-sm outline-none focus:border-violet-400"
                  />

                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="rounded-xl bg-violet-600 px-4 text-white disabled:opacity-50"
                  >
                    <FiSend />
                  </button>
                </form>

                {sources.length > 0 && (
                  <p className="mt-2 text-xs text-slate-500">
                    Answer generated using {sources.length} document sources.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
            <FiClock />
            Your personal learning workspace
          </div>
        </div>
      </section>

      {/* Feature Shortcuts */}
      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-6 pb-16 md:grid-cols-4">
        {[
          {
            icon: <FiBookOpen />,
            title: "Smart Summary",
            desc: "Understand the big picture",
            color: "bg-violet-100 text-violet-600",
          },
          {
            icon: <FiHeadphones />,
            title: "Audio Learning",
            desc: "Listen and revise anywhere",
            color: "bg-pink-100 text-pink-600",
          },
          {
            icon: <FiList />,
            title: "Key Concepts",
            desc: "Focus on what matters",
            color: "bg-amber-100 text-amber-600",
          },
          {
            icon: <FiMessageCircle />,
            title: "Ask MindCast",
            desc: "Get answers from your content",
            color: "bg-emerald-100 text-emerald-600",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-white bg-white/70 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div
              className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl text-xl ${item.color}`}
            >
              {item.icon}
            </div>

            <h3 className="font-bold">{item.title}</h3>

            <p className="mt-1 text-xs text-slate-500">
              {item.desc}
            </p>
          </div>
        ))}
      </section>

      <footer className="pb-8 text-center text-sm text-slate-400">
        Made for curious minds ·{" "}
        <span className="font-semibold text-violet-600">
          MindCast AI
        </span>
      </footer>
    </main>
  );
}
