"use client";

import { useEffect, useState } from "react";
import { getScoreTier } from "@/lib/analyzers/scoring";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "lg";
  delay?: number;
}

export function ScoreGauge({
  score,
  label,
  size = "lg",
  delay = 0,
}: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const tier = getScoreTier(score);

  const dimensions =
    size === "lg"
      ? { width: 180, stroke: 12, radius: 74 }
      : { width: 100, stroke: 8, radius: 40 };

  const circumference = 2 * Math.PI * dimensions.radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timeout = setTimeout(() => {
      const duration = 1200;
      const start = performance.now();
      const animate = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(score * eased));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timeout);
  }, [score, delay]);

  const scoreColor =
    score >= 85
      ? "stroke-emerald-500"
      : score >= 70
        ? "stroke-blue-500"
        : score >= 50
          ? "stroke-amber-500"
          : "stroke-red-500";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: dimensions.width, height: dimensions.width }}>
        <svg
          className="-rotate-90 transform"
          width={dimensions.width}
          height={dimensions.width}
        >
          <circle
            cx={dimensions.width / 2}
            cy={dimensions.width / 2}
            r={dimensions.radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={dimensions.stroke}
            className="text-muted/30"
          />
          <circle
            cx={dimensions.width / 2}
            cy={dimensions.width / 2}
            r={dimensions.radius}
            fill="none"
            strokeWidth={dimensions.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${scoreColor} transition-all duration-300`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold ${size === "lg" ? "text-4xl" : "text-xl"} ${tier.color}`}
          >
            {animatedScore}
          </span>
          {size === "lg" && (
            <span className="text-xs text-muted-foreground">{tier.label}</span>
          )}
        </div>
      </div>
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
    </div>
  );
}
