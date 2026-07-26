"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatedBackground } from "@/components/layout/AnimatedBackground";
import { ScoreCircle } from "@/components/feedback/ScoreCircle";
import { FeedbackCards } from "@/components/feedback/FeedbackCards";
import { TranscriptHighlighter, EvaluatedWord } from "@/components/feedback/TranscriptHighlighter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Download, Share2, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { EvaluationResult } from "@/lib/ai/gemini";
import { getResult } from "@/lib/storage";
import { AudioPlayer } from "@/components/audio/AudioPlayer";
import { useRef } from "react";

interface ResultData extends EvaluationResult {
  words: EvaluatedWord[];
  transcript: string;
  timestamp: string;
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  const [data, setData] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!id) {
      router.push("/");
      return;
    }

    const loadData = async () => {
      try {
        const stored = await getResult(id);
        if (stored) {
          setData(stored.result);
          if (stored.audioBlob) {
            setAudioUrl(URL.createObjectURL(stored.audioBlob));
          }
        } else {
          toast.error("Result not found.");
          router.push("/");
        }
      } catch (err) {
        console.error("Failed to load result from IndexedDB:", err);
        toast.error("Failed to load result.");
        router.push("/");
      } finally {
        setLoading(false);
      }
    };

    loadData();
    
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [id, router]);

  const handleExport = () => {
    // Basic implementation for export. 
    // In a real app, this would use html2canvas + jsPDF to export the view.
    toast.success("Report export started. Check your downloads.");
    if (typeof window !== 'undefined') {
        window.print(); // Easy fallback for generating PDF
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "My PronounceAI Score",
        text: `I scored ${data?.overall_score}/100 on PronounceAI!`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleWordClick = (start: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = start;
      audioRef.current.play().catch(console.error);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex-1 flex flex-col items-center p-4 py-8">
      <AnimatedBackground />
      
      <div className="w-full max-w-5xl space-y-8 relative z-10">
        
        {/* Header actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Button variant="ghost" onClick={() => router.push("/analyze")} className="w-fit">
            <ArrowLeft className="mr-2 w-4 h-4" />
            Analyze Another
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="mr-2 w-4 h-4" />
              Share
            </Button>
            <Button size="sm" onClick={handleExport}>
              <Download className="mr-2 w-4 h-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Top Section: Score & Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          <div className="md:col-span-4 flex flex-col items-center justify-center p-8 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl shadow-sm h-full">
            <ScoreCircle score={data.overall_score} />
            
            {data.score_explanation && data.score_explanation.length > 0 && (
              <div className="mt-8 w-full border-t border-border/40 pt-6">
                <h3 className="font-semibold text-lg mb-4 text-center">Why this score?</h3>
                <ul className="space-y-3">
                  {data.score_explanation.map((explanation: string, i: number) => (
                    <li key={i} className="flex items-start text-sm text-muted-foreground leading-relaxed">
                      <span className="mr-2.5 mt-1.5 w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                      <span>{explanation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="md:col-span-8 flex flex-col justify-center h-full">
            <h2 className="text-2xl font-bold mb-4 px-1">Detailed Metrics</h2>
            <FeedbackCards 
              fluency={data.fluency}
              clarity={data.clarity}
              accent={data.accent}
              pace={data.pace}
              confidence={data.confidence}
            />
          </div>
        </div>

        {/* Interactive Transcript */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-1">
            <div>
              <h2 className="text-2xl font-bold mb-1">Interactive Transcript</h2>
              <p className="text-muted-foreground text-sm">Click any word to play from that exact moment.</p>
            </div>
          </div>
          
          {audioUrl && (
            <AudioPlayer ref={audioRef} audioUrl={audioUrl} onTimeUpdate={setCurrentTime} />
          )}

          <TranscriptHighlighter words={data.words} onWordClick={handleWordClick} currentTime={currentTime} />
        </div>

        {/* Actionable Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-card/40 backdrop-blur-xl border-border/50">
            <CardHeader>
              <CardTitle>Overall Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{data.overall_feedback}</p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/40 backdrop-blur-xl border-border/50">
            <CardHeader>
              <CardTitle>Insights & Practice</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion className="w-full">
                <AccordionItem value="mistakes">
                  <AccordionTrigger>Most Common Mistakes</AccordionTrigger>
                  <AccordionContent>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      {data.most_common_mistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="suggestions">
                  <AccordionTrigger>Practice Suggestions</AccordionTrigger>
                  <AccordionContent>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      {data.practice_suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="exercises">
                  <AccordionTrigger>Targeted Exercises</AccordionTrigger>
                  <AccordionContent>
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                      {data.exercises.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
