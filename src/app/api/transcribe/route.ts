import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// Initialize lazily so the app still works without OPENAI_API_KEY
// (transcription is optional — users can also paste text)
function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("audio") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    // 25 MB limit (Whisper's max)
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Max size is 25 MB." },
        { status: 400 }
      );
    }

    const supportedTypes = [
      "audio/mpeg", "audio/mp4", "audio/wav", "audio/webm",
      "audio/ogg", "audio/x-m4a", "video/mp4", "video/webm",
    ];
    if (!supportedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}` },
        { status: 400 }
      );
    }

    const openai = getOpenAIClient();

    const transcription = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      response_format: "text",
    });

    return NextResponse.json({ transcript: transcription });
  } catch (err) {
    console.error("Transcription error:", err);

    if (err instanceof Error && err.message.includes("OPENAI_API_KEY")) {
      return NextResponse.json(
        { error: "Audio transcription is not configured. Please add OPENAI_API_KEY to your .env.local file." },
        { status: 501 }
      );
    }

    return NextResponse.json({ error: "Transcription failed" }, { status: 500 });
  }
}

// Needed for large file uploads
export const config = {
  api: { bodyParser: false },
};
