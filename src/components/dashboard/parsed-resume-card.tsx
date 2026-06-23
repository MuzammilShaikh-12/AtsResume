import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ParsedResume } from "@/lib/types/resume";

interface ParsedResumeCardProps {
  resume: ParsedResume;
}

export function ParsedResumeCard({ resume }: ParsedResumeCardProps) {
  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Parsed Resume Data</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contact */}
        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Contact
          </h4>
          <div className="grid gap-1 text-sm">
            {resume.contact.name && <p>{resume.contact.name}</p>}
            {resume.contact.email && <p>{resume.contact.email}</p>}
            {resume.contact.phone && <p>{resume.contact.phone}</p>}
            {resume.contact.location && <p>{resume.contact.location}</p>}
          </div>
        </div>

        {/* Skills */}
        {resume.skills.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Skills ({resume.skills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((s) => (
                <Badge key={s} variant="secondary" className="text-xs">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Experience */}
        {resume.experience.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Experience ({resume.experience.length})
            </h4>
            {resume.experience.map((exp, i) => (
              <div key={i} className="mb-2 text-sm">
                <p className="font-medium">{exp.title}</p>
                <p className="text-muted-foreground">{exp.company}</p>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {resume.education.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Education
            </h4>
            {resume.education.map((edu, i) => (
              <div key={i} className="text-sm">
                <p className="font-medium">{edu.institution}</p>
                {edu.degree && (
                  <p className="text-muted-foreground">{edu.degree}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
