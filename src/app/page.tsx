import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AnimatedBackground } from "@/components/layout/AnimatedBackground";
import { Mic2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DynamicFeaturesSection } from "@/components/layout/DynamicFeaturesSection";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center">
      <AnimatedBackground />
      
      {/* Hero Section */}
      <section className="w-full py-32 md:py-48 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 backdrop-blur-md">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
          AI Pronunciation Evaluation
        </div>
        
        <h1 className="max-w-4xl font-bold tracking-tight text-5xl md:text-7xl lg:text-8xl mb-6 bg-clip-text text-transparent bg-gradient-to-br from-foreground via-foreground to-muted-foreground drop-shadow-sm">
          Speak Better.<br className="hidden sm:block" /> Powered by AI.
        </h1>
        
        <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
          Upload a short English recording and receive AI-powered pronunciation coaching in seconds. Understand your mistakes and practice with confidence.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            href="/analyze"
            className={cn(buttonVariants({ size: "lg" }), "rounded-full h-14 px-8 text-base shadow-[0_0_40px_8px_rgba(120,0,255,0.2)] hover:shadow-[0_0_60px_12px_rgba(120,0,255,0.3)] transition-shadow")}
          >
            Analyze My Speech
            <Mic2 className="ml-2 h-5 w-5" />
          </Link>
          <Link 
            href="#features"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full h-14 px-8 text-base bg-background/50 backdrop-blur-md")}
          >
            How it works
          </Link>
        </div>
      </section>

      {/* Dynamic Features Section */}
      <DynamicFeaturesSection />
    </div>
  );
}
