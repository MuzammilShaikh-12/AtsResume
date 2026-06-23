import { Lightbulb, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AISuggestion } from "@/lib/types/analysis";

interface AIRecommendationsProps {
  suggestions: AISuggestion[];
}

const priorityColors: Record<
  AISuggestion["priority"],
  "default" | "secondary" | "destructive"
> = {
  high: "destructive",
  medium: "default",
  low: "secondary",
};

export function AIRecommendations({ suggestions }: AIRecommendationsProps) {
  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-amber-500" />
          AI Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {suggestions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No suggestions at this time.</p>
        ) : (
          <div className="space-y-4">
            {suggestions.map((s, i) => (
              <div
                key={i}
                className="rounded-lg border border-border/50 bg-muted/30 p-4 transition-colors hover:bg-muted/50"
              >
                <div className="mb-2 flex items-center gap-2">
                  <Lightbulb className="size-3.5 text-amber-500" />
                  <Badge variant={priorityColors[s.priority]} className="text-xs">
                    {s.priority}
                  </Badge>
                  <span className="text-xs capitalize text-muted-foreground">
                    {s.type.replace("-", " ")}
                  </span>
                </div>
                {s.original && (
                  <p className="mb-1 text-xs text-muted-foreground line-through">
                    {s.original}
                  </p>
                )}
                <p className="text-sm">{s.suggestion}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
