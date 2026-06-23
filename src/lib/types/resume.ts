/** Core resume data structures extracted from uploaded documents */

export interface ContactDetails {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface Experience {
  title: string;
  company: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  bullets: string[];
}

export interface Project {
  name: string;
  description?: string;
  technologies?: string[];
  bullets: string[];
}

export interface Education {
  institution: string;
  degree?: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  gpa?: string;
}

export interface Certification {
  name: string;
  issuer?: string;
  date?: string;
}

export interface ParsedResume {
  rawText: string;
  html?: string;
  fileType: "pdf" | "docx";
  contact: ContactDetails;
  skills: string[];
  experience: Experience[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
  sections: Record<string, string>;
}
