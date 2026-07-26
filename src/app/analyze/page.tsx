"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadZone } from "@/components/audio/UploadZone";
import { AnimatedBackground } from "@/components/layout/AnimatedBackground";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { saveResult } from "@/lib/storage";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AnalyzePage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<string>("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    if (!consentGiven) {
      toast.error("Please provide consent to process your audio.");
      return;
    }

    setIsProcessing(true);
    setProgress(10);
    setStage("Uploading audio...");
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("audio", file);

      // Simulate step-by-step progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(p => {
          if (p < 40) return p + 5;
          if (p < 80) {
            setStage("Analyzing pronunciation with AI...");
            return p + 2;
          }
          if (p < 95) {
            setStage("Generating detailed report...");
            return p + 1;
          }
          return p;
        });
      }, 500);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to analyze audio");
      }

      setProgress(100);
      setStage("Complete!");

      const data = await response.json();
      // Save to IndexedDB for the results page to read, including the audio file
      const id = Date.now().toString();
      await saveResult(id, data, file);

      // Small delay to show 100%
      setTimeout(() => {
        router.push(`/results?id=${id}`);
      }, 500);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "An unexpected error occurred.");
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      <AnimatedBackground />
      
      <div className="w-full max-w-3xl flex flex-col gap-8 relative z-10 py-12">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Evaluate Your Speech</h1>
          <p className="text-muted-foreground">Upload a 30-45s English recording for instant AI coaching.</p>
        </div>

        <Card className="border-border/50 bg-card/60 backdrop-blur-xl shadow-lg">
          <CardHeader>
            <CardTitle>Upload Audio</CardTitle>
            <CardDescription>
              We accept MP3, WAV, and M4A up to 10MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <UploadZone onFileAccepted={handleUpload} isProcessing={isProcessing} />
            
            <div className="flex items-center space-x-2 bg-muted/30 p-4 rounded-lg border border-border/40">
              <Checkbox 
                id="consent" 
                checked={consentGiven} 
                onCheckedChange={(c) => setConsentGiven(c as boolean)} 
                disabled={isProcessing}
              />
              <label 
                htmlFor="consent" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                I consent to having my audio temporarily processed for pronunciation analysis. I understand the audio will be deleted immediately after analysis.
              </label>
            </div>

            {errorMsg && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex flex-col items-center justify-center text-center space-y-3 animate-in fade-in zoom-in-95">
                <AlertCircle className="w-8 h-8 text-destructive" />
                <div>
                  <h3 className="font-semibold text-foreground">Analysis Failed</h3>
                  <p className="text-sm text-muted-foreground mt-1">{errorMsg}</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => setErrorMsg(null)}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              </div>
            )}

            {isProcessing && (
              <div className="space-y-3 pt-4 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-primary">{stage}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
