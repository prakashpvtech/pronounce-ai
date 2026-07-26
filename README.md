# PronounceAI — Speak Better, Powered by AI

[![CI](https://github.com/prakashpvtech/pronounce-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/prakashpvtech/pronounce-ai/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**PronounceAI** is an AI pronunciation-evaluation platform that helps users improve their
spoken English. It analyzes a short audio recording and returns detailed, word-level
feedback — transcription, mispronunciation highlights, and corrections — powered by
**Google Gemini**.

> Runs locally with `npm run dev`. Needs a Google Gemini API key.

## Features

- **AI Analysis** — accurate transcription of spoken audio via Google Gemini.
- **Word-level Feedback** — highlights mispronounced words with explanations and corrections.
- **Instant Results** — fast, edge-ready Next.js architecture.
- **Privacy-first (DPDP-conscious)** — audio is processed ephemerally; see [`DPDP.md`](DPDP.md).
- **Detailed Metrics** — fluency, clarity, accent, pace, and confidence.
- **Polished UI** — glassmorphism-inspired dark mode with Tailwind CSS and Framer Motion.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- **Backend:** Next.js Route Handlers
- **AI:** Google Gemini (`@google/genai`, `gemini-2.5-flash`) — audio transcription + structured JSON evaluation
- **Deployment:** Vercel

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for a deeper design overview.

## Folder Structure

```text
src/
├── app/                  # Next.js pages and API routes
│   ├── api/analyze/      # API route: sends audio to Gemini, returns evaluation
│   ├── analyze/          # Audio upload flow
│   └── results/          # Score and feedback display
├── components/           # Reusable UI components
│   ├── ui/               # shadcn/ui primitives
│   ├── layout/           # Header, Footer, AnimatedBackground
│   ├── audio/            # UploadZone (react-dropzone)
│   └── feedback/         # ScoreCircle, TranscriptHighlighter
└── lib/
    ├── ai/gemini.ts      # Gemini client + evaluation schema
    └── utils.ts          # Tailwind merge utilities
```

## Getting Started

**Prerequisites:** Node.js 20+ and a Google Gemini API key
([get one here](https://aistudio.google.com/apikey)).

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# then set GEMINI_API_KEY in .env.local

# 3. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | **Yes** | Google Gemini API key used for transcription and evaluation. |

> Copy `.env.example` → `.env.local`. Real `.env*` files are gitignored and must never be committed.

## Deployment

Optimized for **Vercel** — push to GitHub, import the repo in Vercel, and add
`GEMINI_API_KEY` to the project's environment variables.

## Roadmap

- **Storage:** history is currently in the browser (`localStorage`); optional accounts with encrypted cloud storage could follow.
- **Scale:** offload audio processing to a background queue (e.g. Inngest/Upstash) for large files.
- **Languages:** currently English-only; expandable to other languages Gemini supports.

## License

Released under the [MIT License](LICENSE).
