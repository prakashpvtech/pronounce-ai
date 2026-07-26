import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Wind, Volume2, Globe2, Gauge, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedbackCardsProps {
  fluency: number;
  clarity: number;
  accent: number;
  pace: number;
  confidence: number;
}

export function FeedbackCards({ fluency, clarity, accent, pace, confidence }: FeedbackCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      <MetricCard title="Fluency" score={fluency} icon={Wind} color="bg-chart-1" />
      <MetricCard title="Clarity" score={clarity} icon={Volume2} color="bg-chart-2" />
      <MetricCard title="Accent" score={accent} icon={Globe2} color="bg-chart-3" />
      <MetricCard title="Pace" score={pace} icon={Gauge} color="bg-chart-4" />
      <MetricCard title="Confidence" score={confidence} icon={Target} color="bg-chart-5" />
    </div>
  );
}

function MetricCard({ title, score, icon: Icon, color }: { title: string, score: number, icon: any, color: string }) {
  let scoreColor = "text-primary";
  if (score < 60) scoreColor = "text-destructive";
  else if (score < 80) scoreColor = "text-yellow-500";
  else if (score >= 90) scoreColor = "text-green-500";

  return (
    <Card className="bg-card/40 backdrop-blur-xl border-border/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center bg-background/50 border border-border/50", scoreColor)}>
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold mb-3", scoreColor)}>{score}%</div>
        <Progress value={score} className="h-1.5" />
      </CardContent>
    </Card>
  );
}
