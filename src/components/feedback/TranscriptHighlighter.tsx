"use client";

import { useEffect, useRef } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Lightbulb } from "lucide-react";

export interface EvaluatedWord {
  word: string;
  start: number;
  end: number;
  issue: string | null;
  severity: "correct" | "minor" | "incorrect";
  correction: string | null;
  reason: string | null;
  practice_tip: string | null;
}

interface TranscriptHighlighterProps {
  words: EvaluatedWord[];
  onWordClick?: (start: number) => void;
  currentTime?: number;
}

export function TranscriptHighlighter({ words, onWordClick, currentTime = 0 }: TranscriptHighlighterProps) {
  const activeWordRef = useRef<HTMLElement>(null);
  const hasTimestamps = words.some(w => w.end > 0);

  useEffect(() => {
    if (hasTimestamps && activeWordRef.current) {
      activeWordRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest"
      });
    }
  }, [currentTime, hasTimestamps]);

  return (
    <div className="flex flex-wrap gap-x-[4px] gap-y-2 w-full max-w-full whitespace-normal break-words leading-[1.7] text-lg md:text-xl p-6 bg-card/40 backdrop-blur-md rounded-2xl border border-border/50 shadow-inner">
      {words.map((wordObj, i) => {
        const { word, severity, issue, reason, correction, practice_tip, start, end } = wordObj;
        
        const isActive = hasTimestamps && currentTime >= start && currentTime <= end;
        const isPast = hasTimestamps && currentTime > end;
        
        let colorClass = "text-foreground hover:bg-muted";
        let underlineClass = "border-transparent";
        let Icon = CheckCircle2;
        let iconColor = "text-green-500";

        if (severity === "incorrect") {
          colorClass = "text-destructive font-medium bg-destructive/10 hover:bg-destructive/20";
          underlineClass = "border-destructive/40";
          Icon = XCircle;
          iconColor = "text-destructive";
        } else if (severity === "minor") {
          colorClass = "text-yellow-500 font-medium bg-yellow-500/10 hover:bg-yellow-500/20";
          underlineClass = "border-yellow-500/40";
          Icon = AlertTriangle;
          iconColor = "text-yellow-500";
        } else {
          colorClass = "text-foreground hover:bg-green-500/10 hover:text-green-500";
        }

        // Apply real-time synchronization styles
        if (isActive) {
          colorClass = cn(colorClass, "bg-primary/20 text-primary font-semibold ring-1 ring-primary/50 shadow-[0_0_15px_rgba(var(--primary),0.3)]");
        } else if (isPast) {
          colorClass = cn(colorClass, "opacity-50");
        }

        if (severity === "correct") {
          return (
            <span
              key={i}
              ref={isActive ? (activeWordRef as any) : null}
              onClick={() => onWordClick?.(wordObj.start)}
              className={cn("px-1 py-0.5 rounded transition-all duration-300", onWordClick ? "cursor-pointer" : "cursor-default", colorClass)}
            >
              {word}
            </span>
          );
        }

        return (
          <Popover key={i}>
            <PopoverTrigger 
              render={
                <button
                  type="button"
                  ref={isActive ? (activeWordRef as any) : null}
                  onClick={() => onWordClick?.(wordObj.start)}
                  className={cn(
                    "px-1 py-0.5 rounded border-b-2 cursor-pointer transition-all duration-300",
                    colorClass,
                    underlineClass
                  )}
                />
              }
            >
              {word}
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 overflow-hidden border-border/50 shadow-xl" align="center" side="bottom">
              <div className="p-4 bg-muted/30 border-b border-border/40 flex items-center space-x-3">
                <Icon className={cn("w-5 h-5", iconColor)} />
                <div>
                  <h4 className="font-semibold capitalize text-foreground">{word}</h4>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{severity} Issue</p>
                </div>
              </div>
              <div className="p-4 space-y-4 text-sm">
                {issue && (
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Issue detected:</span>
                    <p className="text-muted-foreground">{issue}</p>
                  </div>
                )}
                {correction && (
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Suggested pronunciation:</span>
                    <p className="text-foreground bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-md inline-block">
                      {correction}
                    </p>
                  </div>
                )}
                {reason && (
                  <div>
                    <span className="font-semibold text-foreground block mb-1">Why it happened:</span>
                    <p className="text-muted-foreground">{reason}</p>
                  </div>
                )}
                {practice_tip && (
                  <div className="bg-primary/5 rounded-lg p-3 flex gap-3 border border-primary/10">
                    <Lightbulb className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-primary text-xs uppercase tracking-wider block mb-1">Practice Tip</span>
                      <p className="text-muted-foreground text-xs leading-relaxed">{practice_tip}</p>
                    </div>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        );
      })}
    </div>
  );
}
