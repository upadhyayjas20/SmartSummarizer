"use client";

import { useState, useRef } from "react";
import {
  Mic,
  MicOff,
  Upload,
  FileAudio,
  Sparkles,
  Square,
} from "lucide-react";
import { DEMO_TRANSCRIPT } from "@/lib/demo";
import clsx from "clsx";

interface InputPanelProps {
  onSummarize: (transcript: string) => void;
  isLoading: boolean;
}

type Tab = "paste" | "upload" | "record" | "demo";

export default function InputPanel({ onSummarize, isLoading }: InputPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("paste");
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeError, setTranscribeError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const text =
      activeTab === "demo"
        ? DEMO_TRANSCRIPT
        : transcript.trim();
    if (!text) return;
    onSummarize(text);
  };

  // ── Recording ──────────────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `recording-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        setAudioFile(file);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(
        () => setRecordSeconds((s) => s + 1),
        1000
      );
    } catch {
      alert("Microphone access denied. Please allow microphone access.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // ── Transcription ──────────────────────────────────────────────────────
  const transcribeAudio = async (file: File) => {
    setTranscribing(true);
    setTranscribeError("");
    try {
      const fd = new FormData();
      fd.append("audio", file);
      const res = await fetch("/api/transcribe", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed");
      setTranscript(data.transcript);
      setActiveTab("paste");
    } catch (err) {
      setTranscribeError(
        err instanceof Error ? err.message : "Transcription failed"
      );
    } finally {
      setTranscribing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      transcribeAudio(file);
    }
  };

  const canSubmit =
    !isLoading &&
    !transcribing &&
    (activeTab === "demo" || transcript.trim().length > 20);

  const TABS: { id: Tab; label: string }[] = [
    { id: "paste", label: "Paste transcript" },
    { id: "upload", label: "Upload audio" },
    { id: "record", label: "Record" },
    { id: "demo", label: "Try demo" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={clsx(
              "flex-1 text-sm py-1.5 rounded-lg font-medium transition-all",
              activeTab === t.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Paste */}
      {activeTab === "paste" && (
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={8}
          placeholder={
            "Paste your meeting transcript here...\n\nE.g.:\nJohn: Let's target end of Q2 for the launch...\nSarah: I'll handle the marketing plan by Friday..."
          }
          className="w-full text-sm text-gray-800 placeholder-gray-400 border border-gray-200 rounded-xl p-3.5 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      )}

      {/* Upload */}
      {activeTab === "upload" && (
        <div>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-10 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all"
          >
            <Upload className="mx-auto mb-3 text-gray-400" size={28} />
            <p className="text-sm font-medium text-gray-700">
              Click to upload audio
            </p>
            <p className="text-xs text-gray-400 mt-1">
              MP3, MP4, WAV, WebM, M4A — max 25 MB
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,video/mp4,video/webm"
            className="hidden"
            onChange={handleFileChange}
          />
          {transcribing && (
            <div className="mt-4 flex items-center gap-2 text-sm text-indigo-600">
              <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              Transcribing with Whisper...
            </div>
          )}
          {audioFile && !transcribing && (
            <div className="mt-3 flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
              <FileAudio size={16} className="text-indigo-500" />
              {audioFile.name}
            </div>
          )}
          {transcribeError && (
            <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {transcribeError}
            </p>
          )}
        </div>
      )}

      {/* Record */}
      {activeTab === "record" && (
        <div className="text-center py-8">
          <button
            onClick={recording ? stopRecording : startRecording}
            className={clsx(
              "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 transition-all",
              recording
                ? "bg-red-100 text-red-600 hover:bg-red-200 ring-4 ring-red-200 animate-pulse"
                : "bg-indigo-100 text-indigo-600 hover:bg-indigo-200"
            )}
          >
            {recording ? <Square size={28} /> : <Mic size={28} />}
          </button>

          {recording ? (
            <div>
              <p className="text-sm font-medium text-red-600 mb-1">
                Recording...
              </p>
              <p className="text-2xl font-mono text-gray-800">
                {formatTime(recordSeconds)}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Click to stop recording
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-600">
                {audioFile
                  ? "Recording captured — transcribe it below"
                  : "Click the mic to start recording"}
              </p>
              {audioFile && (
                <button
                  onClick={() => transcribeAudio(audioFile)}
                  disabled={transcribing}
                  className="mt-4 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {transcribing ? "Transcribing..." : "Transcribe recording"}
                </button>
              )}
            </div>
          )}

          {transcribeError && (
            <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {transcribeError}
            </p>
          )}
        </div>
      )}

      {/* Demo */}
      {activeTab === "demo" && (
        <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap font-mono">
          {DEMO_TRANSCRIPT}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={clsx(
          "mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all",
          canSubmit
            ? "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.99]"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        )}
      >
        <Sparkles size={16} />
        {isLoading ? "Analyzing..." : "Summarize meeting"}
      </button>
    </div>
  );
}
