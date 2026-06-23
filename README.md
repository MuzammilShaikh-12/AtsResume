# ResumeCheck — ATS Resume Analyzer

A modern ATS (Applicant Tracking System) resume checker built with Next.js 15, TypeScript, TailwindCSS, shadcn/ui, and Groq AI.

## Features

- **Resume Parsing** — Extract contact details, skills, experience, projects, education, and certifications from PDF/DOCX files
- **ATS Compatibility Analysis** — Detect tables, multi-column layouts, images, icons, non-standard headings, and formatting issues
- **Job Description Matching** — Keyword extraction, matched/missing keywords, and match percentage
- **Resume Quality Analysis** — Action verbs, quantified achievements, measurable impact, weak bullet detection, readability scoring
- **AI Suggestions** — Groq-powered bullet rewrites, skill suggestions, and improvement recommendations
- **Scoring Engine** — ATS Parsing, Formatting, Content Quality, Readability, JD Match, and Overall scores
- **Dashboard UI** — Circular score gauges, keyword charts, strengths/weaknesses, AI recommendations
- **Export** — Download PDF and JSON analysis reports
- **Dark Mode** — System-aware theme toggle

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Environment Variables

Copy the example env file and add your Groq API key:

```bash
cp .env.example .env.local
```

> AI suggestions work without an API key using rule-based fallbacks, but Groq provides significantly better recommendations.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      # Main analysis endpoint
│   │   └── export/
│   │       ├── pdf/route.ts      # PDF report export
│   │       └── json/route.ts     # JSON report export
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── dashboard/                # Dashboard UI components
│   ├── layout/                   # Header, theme toggle
│   ├── providers/                # Theme provider
│   └── ui/                       # shadcn/ui components
└── lib/
    ├── analyzers/                # ATS, JD match, quality, scoring
    ├── ai/                       # Groq AI suggestions
    ├── export/                   # PDF report generator
    ├── parsers/                  # PDF/DOCX parsing
    ├── types/                    # TypeScript interfaces
    ├── analyze.ts                # Analysis orchestrator
    └── constants.ts              # Shared constants
```

## Tech Stack

- [Next.js 15](https://nextjs.org/) — React framework with App Router
- [TypeScript](https://www.typescriptlang.org/) — Type safety
- [TailwindCSS 4](https://tailwindcss.com/) — Utility-first CSS
- [shadcn/ui](https://ui.shadcn.com/) — UI component library
- [Groq API](https://groq.com/) — Fast AI-powered suggestions (OpenAI-compatible)
- [pdf-parse](https://www.npmjs.com/package/pdf-parse) — PDF text extraction
- [mammoth](https://www.npmjs.com/package/mammoth) — DOCX parsing
- [Recharts](https://recharts.org/) — Keyword match charts
- [jsPDF](https://github.com/parallax/jsPDF) — PDF report generation

## License

MIT
