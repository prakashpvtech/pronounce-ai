"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileAudio, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface UploadZoneProps {
  onFileAccepted: (file: File) => void;
  isProcessing?: boolean;
}

const MIN_DURATION = 30; // 30 seconds
const MAX_DURATION = 45; // 45 seconds
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export function UploadZone({ onFileAccepted, isProcessing = false }: UploadZoneProps) {
  const [validating, setValidating] = useState(false);

  const validateAudioDuration = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const audio = new Audio();
      const objectUrl = URL.createObjectURL(file);
      
      audio.addEventListener("loadedmetadata", () => {
        URL.revokeObjectURL(objectUrl);
        const duration = audio.duration;
        
        if (duration < MIN_DURATION) {
          toast.error(`Audio too short (${Math.round(duration)}s). Must be at least ${MIN_DURATION} seconds.`);
          resolve(false);
        } else if (duration > MAX_DURATION) {
          toast.error(`Audio too long (${Math.round(duration)}s). Must be under ${MAX_DURATION} seconds.`);
          resolve(false);
        } else {
          resolve(true);
        }
      });
      
      audio.addEventListener("error", () => {
        URL.revokeObjectURL(objectUrl);
        toast.error("Invalid audio file.");
        resolve(false);
      });
      
      audio.src = objectUrl;
    });
  };

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      const error = rejectedFiles[0].errors[0];
      if (error.code === "file-too-large") {
        toast.error(`File too large. Maximum size is ${MAX_SIZE_MB}MB.`);
      } else if (error.code === "file-invalid-type") {
        toast.error("Invalid file type. Please upload MP3, WAV, or M4A.");
      } else {
        toast.error(error.message);
      }
      return;
    }

    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setValidating(true);
    
    const isValid = await validateAudioDuration(file);
    setValidating(false);
    
    if (isValid) {
      onFileAccepted(file);
    }
  }, [onFileAccepted]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/x-m4a': ['.m4a'],
      'audio/mp4': ['.m4a']
    },
    maxFiles: 1,
    maxSize: MAX_SIZE_BYTES,
    disabled: isProcessing || validating
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-80 rounded-3xl border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer overflow-hidden backdrop-blur-sm",
          isDragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-border/60 bg-card/40 hover:bg-card/60 hover:border-primary/50",
          isDragReject && "border-destructive bg-destructive/5",
          (isProcessing || validating) && "opacity-60 cursor-not-allowed pointer-events-none"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="z-10 flex flex-col items-center text-center p-6">
          <div className={cn(
            "p-4 rounded-full mb-6 transition-colors duration-300",
            isDragActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground",
            isDragReject && "bg-destructive/20 text-destructive"
          )}>
            {(validating || isProcessing) ? (
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            ) : isDragReject ? (
              <AlertCircle className="w-10 h-10" />
            ) : isDragActive ? (
              <UploadCloud className="w-10 h-10 animate-bounce" />
            ) : (
              <FileAudio className="w-10 h-10" />
            )}
          </div>
          
          <h3 className="text-2xl font-semibold mb-2">
            {isProcessing ? "Processing audio..." :
             validating ? "Validating duration..." :
             isDragActive ? "Drop audio here" :
             isDragReject ? "File type not supported" :
             "Click or drag audio file"}
          </h3>
          
          <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
            {!isProcessing && !validating && "Upload a 30-45 second English recording. MP3, WAV, or M4A."}
          </p>
          
          {!isProcessing && !validating && (
            <Button variant="secondary" className="rounded-full pointer-events-none">
              Select File
            </Button>
          )}
        </div>
        
        {/* Animated background gradient on drag */}
        <div className={cn(
          "absolute inset-0 opacity-0 transition-opacity duration-500 bg-gradient-to-br from-primary/10 via-transparent to-transparent",
          isDragActive && "opacity-100"
        )} />
      </div>
    </div>
  );
}
