import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ScoreBreakdown } from "@/lib/types/analysis";

interface ScoreBreakdownCardProps {
  scores: ScoreBreakdown;
  hasJobDescription: boolean;
}

const scoreItems = [
  { key: "atsParsingScore" as const, label: "ATS Parsing" },
  { key: "formattingScore" as const, label: "Formatting" },
  { key: "contentQualityScore" as const, label: "Content Quality" },
  { key: "readabilityScore" as const, label: "Readability" },
  { key: "jdMatchScore" as const, label: "JD Match" },
];

export function ScoreBreakdownCard({
  scores,
  hasJobDescription,
}: ScoreBreakdownCardProps) {
  const items = hasJobDescription
    ? scoreItems
    : scoreItems.filter((i) => i.key !== "jdMatchScore");

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => {
          const value = scores[item.key];
          return (
            <div key={item.key} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-medium">{value}/100</span>
              </div>
              <Progress value={value} className="h-2" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
