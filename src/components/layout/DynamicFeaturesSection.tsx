"use client";

import { useEffect, useState } from "react";
import { Activity, Target, BarChart3, Zap, Headphones, ShieldCheck } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { getLatestResult, StoredAnalysis } from "@/lib/storage";
import { NumberCounter } from "@/components/ui/NumberCounter";

export function DynamicFeaturesSection() {
  const [latestData, setLatestData] = useState<StoredAnalysis | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    getLatestResult().then((res) => {
      if (res) setLatestData(res);
    });
  }, []);

  if (!mounted) return null;

  const result = latestData?.result;
  
  const mispronouncedCount = result?.words 
    ? result.words.filter((w: any) => w.severity !== "correct").length 
    : 0;
  
  const wordsSpokenCount = result?.words?.length || 0;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  return (
    <section id="features" className="w-full py-24 bg-background/80 backdrop-blur-2xl border-t border-border/50 relative z-10 overflow-hidden">
      <div className="container mx-auto max-w-6xl px-4">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Your AI Pronunciation Insights</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Every pronunciation report is powered by Google Gemini and provides detailed analysis of your speech, fluency, clarity, pronunciation, pacing, and personalized improvement recommendations.
          </p>
        </div>
        
        {/* Dynamic Cards Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          
          {/* Card 1: AI Analysis */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <Activity className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">AI Analysis</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm flex-1">
              Powered by Google Gemini to evaluate pronunciation, fluency, clarity, speaking pace, and confidence.
            </p>
            <div className="mt-4 pt-4 border-t border-border/40">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block mb-1">Model Used</span>
              <span className="font-semibold text-foreground">Gemini 2.5 Flash</span>
            </div>
          </motion.div>

          {/* Card 2: Pronunciation Summary */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Pronunciation Summary</h3>
            </div>
            <div className="flex-1 flex flex-col justify-center space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Overall Score</span>
                <span className="font-semibold">{result ? <><NumberCounter value={result.overall_score} />/100</> : "Not Available"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Detected Accent</span>
                <span className="font-semibold">Not Available</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Mispronounced Words</span>
                <span className="font-semibold text-destructive">{result ? <NumberCounter value={mispronouncedCount} /> : "Not Available"}</span>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Speech Statistics */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <BarChart3 className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Speech Statistics</h3>
            </div>
            <div className="flex-1 flex flex-col justify-center space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Words Spoken</span>
                <span className="font-semibold">{result ? <NumberCounter value={wordsSpokenCount} /> : "Not Available"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Speaking Duration</span>
                <span className="font-semibold">Not Available</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Words Per Minute</span>
                <span className="font-semibold">Not Available</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Average Confidence</span>
                <span className="font-semibold">{result ? <><NumberCounter value={result.confidence} />%</> : "Not Available"}</span>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Processing Information */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Processing Information</h3>
            </div>
            <div className="flex-1 flex flex-col justify-center space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Processing Time</span>
                <span className="font-semibold">Not Available</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Language Detected</span>
                <span className="font-semibold">{result ? "English" : "Not Available"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Analysis Status</span>
                <span className="font-semibold text-green-500">{result ? "Completed Successfully" : "Not Available"}</span>
              </div>
            </div>
          </motion.div>

          {/* Card 5: Interactive Feedback */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <Headphones className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Interactive Feedback</h3>
            </div>
            <ul className="text-muted-foreground text-sm space-y-2 flex-1 flex flex-col justify-center">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Clickable smart transcript
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Timestamp synchronization
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Word-level pronunciation feedback
              </li>
            </ul>
          </motion.div>

          {/* Card 6: Privacy & Security */}
          <motion.div variants={cardVariants} className="flex flex-col p-6 bg-card/40 backdrop-blur-xl border border-border/50 rounded-3xl hover:bg-card/60 transition-colors shadow-sm min-h-[220px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/10 p-2.5 rounded-2xl border border-primary/20 shrink-0">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Privacy & Security</h3>
            </div>
            <ul className="text-muted-foreground text-sm space-y-2 flex-1 flex flex-col justify-center">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Your recording is processed securely
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Audio is automatically deleted
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                No permanent audio storage
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full shrink-0"></span>
                Designed with privacy-first principles
              </li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Bottom Status Line */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-16 text-center text-sm font-medium text-muted-foreground/60 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4"
        >
          <span>Powered by Google Gemini AI</span>
          <span className="hidden sm:inline">•</span>
          <span>Real-time Pronunciation Analysis</span>
          <span className="hidden sm:inline">•</span>
          <span>Secure Audio Processing</span>
        </motion.div>

      </div>
    </section>
  );
}
