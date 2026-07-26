import { NextRequest, NextResponse } from "next/server";
import { uploadAudioToGemini, analyzeAudioWithGemini } from "@/lib/ai/gemini";
import fs from "fs/promises";
import path from "path";
import os from "os";

// Set max duration for the API route if deploying to Vercel (e.g., 60 seconds)
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let tmpFilePath = "";
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    // Step 1: Save the file locally so Gemini File API can read it
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    tmpFilePath = path.join(os.tmpdir(), `audio-${Date.now()}-${audioFile.name || "upload.webm"}`);
    await fs.writeFile(tmpFilePath, buffer);

    // Step 2: Upload to Gemini
    const mimeType = audioFile.type || "audio/webm";
    const uploadedFile = await uploadAudioToGemini(tmpFilePath, mimeType);
    if (!uploadedFile.uri) {
      throw new Error("Failed to upload file to Gemini, URI is undefined");
    }

    // Step 3: Analyze with Gemini (transcribe + evaluate in one pass)
    const evaluation = await analyzeAudioWithGemini(uploadedFile.uri, mimeType);

    // Step 4: Ensure words have dummy timestamps for frontend compatibility
    // Since Gemini doesn't provide word-level timestamps in the structured output
    const finalWords = (evaluation.words || []).map(wordObj => ({
      ...wordObj,
      start: 0,
      end: 0,
    }));

    const result = {
      ...evaluation,
      words: finalWords,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Analysis API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process audio" },
      { status: 500 }
    );
  } finally {
    if (tmpFilePath) {
      try {
        await fs.unlink(tmpFilePath);
      } catch (err) {
        console.error("Failed to clean up temp file:", err);
      }
    }
  }
}
