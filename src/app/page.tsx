"use client";

import { useState } from "react";
import { Mic2 } from "lucide-react";
import InputPanel from "@/components/InputPanel";
import LoadingState from "@/components/LoadingState";
import ResultPanel from "@/components/ResultPanel";
import { MeetingSummary } from "@/lib/types";

type AppState = "idle" | "loading" | "result";

export default function Home() {
  const [state, setState] = useState<AppState>("idle");
  const [result, setResult] = useState<MeetingSummary | null>(null);
  const [error, setError] = useState("");

  const handleSummarize = async (transcript: string) => {
    setState("loading");
    setError("");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setResult(data.result);
      setState("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setState("idle");
    }
  };

  const handleReset = () => {
    setState("idle");
    setResult(null);
    setError("");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white mb-4">
            <Mic2 size={22} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            Meeting Summarizer
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Paste a transcript or upload audio — get a summary, decisions, and
            action items instantly.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {/* Content */}
        {state === "idle" && (
          <InputPanel onSummarize={handleSummarize} isLoading={false} />
        )}
        {state === "loading" && <LoadingState />}
        {state === "result" && result && (
          <ResultPanel result={result} onReset={handleReset} />
        )}

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-8">
          Powered by Claude · Transcription by Whisper
        </p>
      </div>
    </main>
  );
}
