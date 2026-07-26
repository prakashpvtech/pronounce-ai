"use client";

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AudioPlayerProps {
  audioUrl: string;
  onTimeUpdate?: (time: number) => void;
}

export const AudioPlayer = forwardRef<HTMLAudioElement, AudioPlayerProps>(
  ({ audioUrl, onTimeUpdate }, ref) => {
    const internalRef = useRef<HTMLAudioElement>(null);
    useImperativeHandle(ref, () => internalRef.current as HTMLAudioElement);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
      const audio = internalRef.current;
      if (!audio) return;

      const updateTime = () => {
        setCurrentTime(audio.currentTime);
        onTimeUpdate?.(audio.currentTime);
      };
      const updateDuration = () => setDuration(audio.duration);
      const onEnded = () => setIsPlaying(false);

      audio.addEventListener("timeupdate", updateTime);
      audio.addEventListener("loadedmetadata", updateDuration);
      audio.addEventListener("ended", onEnded);

      return () => {
        audio.removeEventListener("timeupdate", updateTime);
        audio.removeEventListener("loadedmetadata", updateDuration);
        audio.removeEventListener("ended", onEnded);
      };
    }, []);

    const togglePlay = () => {
      if (internalRef.current) {
        if (isPlaying) {
          internalRef.current.pause();
        } else {
          internalRef.current.play();
        }
        setIsPlaying(!isPlaying);
      }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = Number(e.target.value);
      if (internalRef.current) {
        internalRef.current.currentTime = time;
        setCurrentTime(time);
        onTimeUpdate?.(time);
      }
    };

    const formatTime = (time: number) => {
      if (isNaN(time)) return "0:00";
      const minutes = Math.floor(time / 60);
      const seconds = Math.floor(time % 60);
      return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    return (
      <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border/50 shadow-sm w-full">
        <audio ref={internalRef} src={audioUrl} preload="metadata" />
        
        <Button
          variant="secondary"
          size="icon"
          className="rounded-full shrink-0 w-12 h-12"
          onClick={togglePlay}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
        </Button>

        <div className="flex flex-col flex-1 gap-1">
          <div className="flex justify-between text-xs font-medium text-muted-foreground px-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
          />
        </div>

        <div className="shrink-0 p-2 text-muted-foreground hidden sm:block">
          <Volume2 className="w-5 h-5" />
        </div>
      </div>
    );
  }
);
AudioPlayer.displayName = "AudioPlayer";
