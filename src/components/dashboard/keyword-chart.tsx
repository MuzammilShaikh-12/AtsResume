"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface KeywordChartProps {
  matched: string[];
  missing: string[];
}

export function KeywordChart({ matched, missing }: KeywordChartProps) {
  const data = [
    { name: "Matched", count: matched.length, fill: "var(--color-chart-2)" },
    { name: "Missing", count: missing.length, fill: "var(--color-destructive)" },
  ];

  if (matched.length === 0 && missing.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        Add a job description to see keyword matching
      </div>
    );
  }

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={70} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--popover))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
