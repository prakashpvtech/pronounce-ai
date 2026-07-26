# Architecture & Production Design

## System Architecture
PronounceAI follows a modern serverless architecture utilizing Next.js App Router for both the frontend and backend. 

### Frontend Flow
1. **Landing Page:** Static UI built with Tailwind CSS and Framer Motion.
2. **Audio Upload:** Uses `react-dropzone` for drag-and-drop. Client-side validation checks file size (<10MB), type (MP3, WAV, M4A), and duration (30-45s) using the browser's native `Audio` API before uploading to save bandwidth and API calls.
3. **Processing State:** A simulated progress bar enhances perceived performance while waiting for the AI response.
4. **Results Page:** Reads the AI response from `localStorage`. Displays a highly interactive, color-coded transcript. Uses Radix UI (via Shadcn) for accessible Popovers to show word-level feedback.

### Backend Flow (API Route)
1. **Endpoint:** `POST /api/analyze`
2. **Input Validation:** Extracts `FormData` and verifies the presence of an audio file.
3. **Transcription Pipeline:** 
   - Audio is sent to OpenAI's **Whisper** model (`whisper-1`).
   - We explicitly request `timestamp_granularities: ["word"]` to retrieve precise start and end times for every single word spoken.
4. **Evaluation Pipeline:**
   - The transcript and word timestamps are sent to **GPT-4o**.
   - We enforce a strict JSON schema using OpenAI's Structured Outputs (`zodResponseFormat`).
   - GPT acts as a pronunciation coach, analyzing fluency, clarity, accent, and pace, and grading each word.
5. **Data Merge:** The API merges GPT's evaluations with Whisper's exact timestamps to ensure accurate frontend highlighting.
6. **Response:** A comprehensive JSON object is returned.

## Security & Scalability
- **Rate Limiting:** Vercel Edge caching and middleware can be applied to prevent API abuse.
- **Payload Limits:** Next.js body size limits prevent massive files from crashing the server.
- **Timeouts:** The API route specifies `maxDuration = 60` to accommodate Whisper + GPT processing times without hitting standard 10s serverless limits.
- **Error Boundaries:** Frontend handles unexpected failures with robust try/catch blocks and UI toasts.

## Production Considerations
- **Caching:** Currently, no caching is applied because each evaluation is unique.
- **Future Scaling:** If usage grows, the synchronous API call should be replaced with an async webhook pattern (e.g., using Inngest) to prevent long-held HTTP connections.
