import Link from "next/link";
import { Mic2, GitBranch } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
      <div className="container mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2 transition-opacity hover:opacity-80">
          <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
            <Mic2 className="h-5 w-5 text-primary" />
          </div>
          <span className="font-bold tracking-tight text-lg">PronounceAI</span>
        </Link>
        <nav className="flex items-center space-x-6">
          <Link href="/analyze" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Analyze Speech
          </Link>
          <Link 
            href="https://github.com" 
            target="_blank" 
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:flex")}
          >
            <GitBranch className="mr-2 h-4 w-4" />
            GitHub
          </Link>
          <Link 
            href="/analyze"
            className={buttonVariants({ size: "sm" })}
          >
            Try Now
          </Link>
        </nav>
      </div>
    </header>
  );
}
