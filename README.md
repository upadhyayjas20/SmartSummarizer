# Meeting Summarizer

AI-powered meeting summaries, decisions, and action items — built with Next.js + Claude + Whisper.

## Features

- **Paste a transcript** → instant AI summary
- **Upload audio** (MP3, WAV, WebM, M4A) → transcribed by Whisper, then summarized
- **Record in-browser** → hit record, stop, transcribe, summarize
- **Outputs:** summary · key decisions · action items with owner + due date
- **Export:** copy to clipboard · draft follow-up email

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Summarization AI | Claude (`claude-sonnet-4-20250514`) via Anthropic SDK |
| Transcription AI | OpenAI Whisper (`whisper-1`) |
| Styling | Tailwind CSS |
| Icons | Lucide React |

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd meeting-summarizer
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Required — get from https://console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-...

# Optional — only needed for audio upload/recording features
# Get from https://platform.openai.com
OPENAI_API_KEY=sk-...
```

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── summarize/route.ts   # POST /api/summarize — calls Claude
│   │   └── transcribe/route.ts  # POST /api/transcribe — calls Whisper
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                 # Main page
├── components/
│   ├── InputPanel.tsx           # Transcript input, file upload, recording
│   ├── LoadingState.tsx         # Animated progress indicator
│   └── ResultPanel.tsx          # Summary, decisions, action items, export
└── lib/
    ├── demo.ts                  # Demo transcript
    └── types.ts                 # Shared TypeScript types
```

## API Reference

### `POST /api/summarize`

**Request:**
```json
{ "transcript": "Sarah: Let's talk about the launch..." }
```

**Response:**
```json
{
  "result": {
    "duration": "~15 min",
    "participants": ["Sarah", "Marcus"],
    "summary": "The team aligned on a July 15th beta launch...",
    "decisions": ["14-day free trial pricing model selected"],
    "actions": [
      { "task": "Set up staging environment", "owner": "Marcus", "due": "Thursday" }
    ]
  }
}
```

### `POST /api/transcribe`

**Request:** `multipart/form-data` with `audio` field (File)

**Response:**
```json
{ "transcript": "Sarah: Alright, let's kick off the Q3 planning call..." }
```

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

## Next Steps / Ideas

- [ ] User accounts + history (save past meetings)
- [ ] Notion / Slack / Linear integration for action items
- [ ] Speaker diarization (identify who said what from audio)
- [ ] Calendar integration — auto-pull transcripts from Zoom/Meet
- [ ] Team workspace with shared meeting history
- [ ] Subscription billing with Stripe (freemium model)
