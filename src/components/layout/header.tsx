import { FileSearch } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileSearch className="size-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              ResumeCheck
            </h1>
            <p className="text-xs text-muted-foreground">
              ATS Resume Analyzer
            </p>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
