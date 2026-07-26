import { GoogleGenAI, Type, Schema } from "@google/genai";

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy",
});

export interface EvaluatedWord {
  word: string;
  start?: number;
  end?: number;
  severity: "correct" | "minor" | "incorrect";
  issue?: string | null;
  correction?: string | null;
  reason?: string | null;
  practice_tip?: string | null;
}

export interface EvaluationResult {
  overall_score: number;
  score_explanation: string[];
  fluency: number;
  clarity: number;
  accent: number;
  pace: number;
  confidence: number;
  words: EvaluatedWord[];
  overall_feedback: string;
  most_common_mistakes: string[];
  practice_suggestions: string[];
  exercises: string[];
  transcript?: string;
}

const evaluationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    overall_score: { type: Type.NUMBER, description: "A score from 0 to 100 for overall pronunciation quality" },
    score_explanation: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Array of brief sentences explaining the score" },
    fluency: { type: Type.NUMBER, description: "0-100 score for fluency" },
    clarity: { type: Type.NUMBER, description: "0-100 score for clarity of speech" },
    accent: { type: Type.NUMBER, description: "0-100 score for native-like accent/pronunciation" },
    pace: { type: Type.NUMBER, description: "0-100 score for appropriate pacing (neither too fast nor too slow)" },
    confidence: { type: Type.NUMBER, description: "0-100 score for confidence in delivery" },
    words: {
      type: Type.ARRAY,
      description: "Array of words spoken in the audio, evaluated for pronunciation",
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["correct", "minor", "incorrect"], description: "Severity of pronunciation issue" },
          issue: { type: Type.STRING, nullable: true, description: "Description of the pronunciation issue, if any" },
          correction: { type: Type.STRING, nullable: true, description: "How to properly pronounce it, e.g. using phonetic spelling" },
          reason: { type: Type.STRING, nullable: true, description: "Why the issue occurred" },
          practice_tip: { type: Type.STRING, nullable: true, description: "Tip for practicing the word" },
        },
        required: ["word", "severity"]
      }
    },
    overall_feedback: { type: Type.STRING, description: "Detailed overall feedback focusing on English pronunciation" },
    most_common_mistakes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of common mistakes observed" },
    practice_suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Suggestions on how to improve" },
    exercises: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific exercises to practice" },
    transcript: { type: Type.STRING, description: "The complete transcribed text of the audio" }
  },
  required: [
    "overall_score",
    "score_explanation",
    "fluency",
    "clarity",
    "accent",
    "pace",
    "confidence",
    "words",
    "overall_feedback",
    "most_common_mistakes",
    "practice_suggestions",
    "exercises",
    "transcript"
  ]
};

export async function uploadAudioToGemini(filePath: string, mimeType: string) {
  try {
    const uploadedFile = await client.files.upload({
      file: filePath,
      config: { mimeType }
    });
    return uploadedFile;
  } catch (error: any) {
    console.error("Gemini Upload API Error:", error);
    throw new Error(`Failed to upload audio to Gemini: ${error.message || "Unknown error"}`);
  }
}

export async function analyzeAudioWithGemini(fileUri: string, mimeType: string): Promise<EvaluationResult> {
  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: "Listen to this audio recording of a user speaking English. First, transcribe exactly what the user said (ignore minor stutters, but capture the exact words). Second, evaluate their English pronunciation in extreme detail. Identify any words that were mispronounced and provide specific corrections. Return the result adhering strictly to the JSON schema." },
            {
              fileData: {
                fileUri: fileUri,
                mimeType: mimeType
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: evaluationSchema,
        temperature: 0.1,
      }
    });

    if (!response.text) {
      throw new Error("No text response from Gemini");
    }

    const evaluation = JSON.parse(response.text) as EvaluationResult;
    return evaluation;
  } catch (error: any) {
    console.error("Gemini Generation API Error:", error);
    throw new Error(`Failed to analyze audio with Gemini: ${error.message || "Unknown error"}`);
  }
}
