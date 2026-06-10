import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { MeetingSummary } from "@/lib/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are an expert meeting analyst. Given a meeting transcript, extract structured information and return it as a valid JSON object.

Always return ONLY a raw JSON object with no markdown fences, no preamble, and no trailing text.

The JSON must have exactly this shape:
{
  "duration": "estimated duration as a short string e.g. '~15 min'",
  "participants": ["array", "of", "participant", "names"],
  "summary": "2-3 sentence plain-language summary of what was discussed and decided",
  "decisions": ["decision made 1", "decision made 2"],
  "actions": [
    {
      "task": "specific task description",
      "owner": "person responsible or null",
      "due": "due date/time mentioned or null"
    }
  ]
}

Rules:
- participants: extract every unique name that speaks
- decisions: only include concrete decisions, not discussion points
- actions: be specific about what needs to happen; infer owner from context
- summary: factual, no fluff`;

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { error: "transcript is required" },
        { status: 400 }
      );
    }

    if (transcript.length > 50000) {
      return NextResponse.json(
        { error: "Transcript too long (max 50,000 characters)" },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Analyze this meeting transcript:\n\n${transcript}`,
        },
      ],
    });

    const raw = message.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { type: "text"; text: string }).text)
      .join("");

    const clean = raw.replace(/```json|```/g, "").trim();
    const result: MeetingSummary = JSON.parse(clean);

    return NextResponse.json({ result });
  } catch (err) {
    console.error("Summarize error:", err);

    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
