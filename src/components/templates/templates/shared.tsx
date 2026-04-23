import type { ResumeData } from "@/types/resume";

export function FullName({ resume }: { resume: ResumeData }) {
  return (
    <h1 className="text-2xl font-bold uppercase tracking-[0.12em]">
      {resume.personalInfo.firstName} {resume.personalInfo.lastName}
    </h1>
  );
}

export function ContactLine({ resume }: { resume: ResumeData }) {
  const p = resume.personalInfo;
  return (
    <p className="text-xs text-slate-600">
      {[p.email, p.phone, p.location, p.website, p.linkedin, p.github].filter(Boolean).join(" | ")}
    </p>
  );
}

export function SectionTitle({ text }: { text: string }) {
  return <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-[0.2em]">{text}</h2>;
}
