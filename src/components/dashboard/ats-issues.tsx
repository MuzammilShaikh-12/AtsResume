import { AlertTriangle, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ATSIssue } from "@/lib/types/analysis";

interface ATSIssuesProps {
  issues: ATSIssue[];
}

const severityColors: Record<ATSIssue["severity"], string> = {
  high: "destructive",
  medium: "default",
  low: "secondary",
};

export function ATSIssues({ issues }: ATSIssuesProps) {
  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Shield className="size-4" />
          ATS Compatibility Issues
        </CardTitle>
      </CardHeader>
      <CardContent>
        {issues.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <Shield className="size-4" />
            No ATS issues detected — your resume is ATS-friendly!
          </div>
        ) : (
          <div className="space-y-3">
            {issues.map((issue, i) => (
              <div
                key={i}
                className="rounded-lg border border-border/50 p-3 transition-colors hover:bg-muted/30"
              >
                <div className="mb-1 flex items-center gap-2">
                  <AlertTriangle className="size-3.5 text-amber-500" />
                  <Badge
                    variant={
                      severityColors[issue.severity] as
                        | "default"
                        | "secondary"
                        | "destructive"
                    }
                    className="text-xs"
                  >
                    {issue.severity}
                  </Badge>
                  <span className="text-xs capitalize text-muted-foreground">
                    {issue.type.replace("-", " ")}
                  </span>
                </div>
                <p className="text-sm font-medium">{issue.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {issue.recommendation}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
