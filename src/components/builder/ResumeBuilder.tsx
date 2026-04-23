"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BulletTreeEditor } from "@/components/common/BulletTreeEditor";
import { Button, Input, TextArea } from "@/components/common/FormControls";
import { SectionPanel } from "@/components/common/SectionPanel";
import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { calculateATSScore } from "@/lib/ats/rules";
import {
  generateExperienceBullets,
  generateProjectDescription,
  generateSummary
} from "@/lib/ai/service";
import { safeJoinComma, safeSplitComma, reorderArray } from "@/lib/resume/helpers";
import { createId } from "@/lib/resume/id";
import type {
  AchievementItem,
  CertificationItem,
  CustomSection,
  CustomSectionItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
  SkillGroup
} from "@/types/resume";

type OpenMap = Record<string, boolean>;
type BulletEditorMode = "classic" | "tree";

const initialOpen: OpenMap = {
  personal: true,
  summary: true,
  experience: true,
  education: false,
  skills: false,
  projects: false,
  certifications: false,
  achievements: false,
  languages: false,
  custom: false
};

function blankExperience(): ExperienceItem {
  return {
    id: createId("exp"),
    company: "",
    role: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    bullets: [""]
  };
}

function blankEducation(): EducationItem {
  return {
    id: createId("edu"),
    institution: "",
    degree: "",
    location: "",
    startDate: "",
    endDate: "",
    score: ""
  };
}

function blankSkillGroup(): SkillGroup {
  return {
    id: createId("skill"),
    category: "",
    items: []
  };
}

function blankProject(): ProjectItem {
  return {
    id: createId("proj"),
    name: "",
    role: "",
    link: "",
    technologies: [],
    description: "",
    bullets: [""]
  };
}

function blankCertification(): CertificationItem {
  return {
    id: createId("cert"),
    name: "",
    issuer: "",
    issueDate: "",
    credentialId: ""
  };
}

function blankAchievement(): AchievementItem {
  return {
    id: createId("ach"),
    title: "",
    date: "",
    detail: ""
  };
}

function blankLanguage(): LanguageItem {
  return {
    id: createId("lang"),
    name: "",
    proficiency: ""
  };
}

function blankCustomSection(): CustomSection {
  return {
    id: createId("custom"),
    title: "Custom Section",
    items: [blankCustomSectionItem()]
  };
}

function blankCustomSectionItem(): CustomSectionItem {
  return {
    id: createId("custom-item"),
    heading: "",
    subheading: "",
    date: "",
    location: "",
    bullets: [""]
  };
}

function cloneResumeData(data: ResumeData): ResumeData {
  return JSON.parse(JSON.stringify(data)) as ResumeData;
}

function ArrayActions({
  onMoveUp,
  onMoveDown,
  onDelete,
  disableUp,
  disableDown
}: {
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  disableUp: boolean;
  disableDown: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="ghost" onClick={onMoveUp} disabled={disableUp}>
        ↑
      </Button>
      <Button type="button" variant="ghost" onClick={onMoveDown} disabled={disableDown}>
        ↓
      </Button>
      <Button type="button" variant="danger" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}

interface ResumeBuilderProps {
  initialResume: ResumeData;
  initialTitle?: string;
  initialResumeId?: string | null;
  editorOnly?: boolean;
}

export function ResumeBuilder({
  initialResume,
  initialTitle = "Untitled Resume",
  initialResumeId = null,
  editorOnly = false
}: ResumeBuilderProps) {
  const router = useRouter();
  const [resume, setResume] = useState<ResumeData>(() => cloneResumeData(initialResume));
  const [resumeId, setResumeId] = useState<string | null>(initialResumeId);
  const [resumeTitle, setResumeTitle] = useState(initialTitle);
  const [open, setOpen] = useState<OpenMap>(initialOpen);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [bulletEditorMode, setBulletEditorMode] = useState<BulletEditorMode>("classic");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const atsResult = useMemo(() => calculateATSScore(resume), [resume]);

  useEffect(() => {
    setResume(cloneResumeData(initialResume));
    setResumeId(initialResumeId);
    setResumeTitle(initialTitle);
    setOpen(initialOpen);
    setBusyKey(null);
    setBulletEditorMode("classic");
    setSaveMessage(null);
    setSaveError(null);
  }, [initialResume, initialResumeId, initialTitle]);

  useEffect(() => {
    if (bulletEditorMode !== "tree") {
      return;
    }

    setOpen((prev) => ({
      ...prev,
      experience: true,
      projects: true,
      custom: true
    }));
  }, [bulletEditorMode]);

  const toggle = (key: keyof OpenMap) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${resume.personalInfo.firstName || "resume"}-${resume.personalInfo.lastName || "draft"}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const printResume = () => {
    window.print();
  };

  const saveResume = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const endpoint = resumeId ? `/api/resumes/${resumeId}` : "/api/resumes";
      const method = resumeId ? "PUT" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: resumeTitle,
          data: resume
        })
      });

      const payload = (await response.json()) as {
        error?: string;
        resume?: {
          id: string;
          title: string;
          data: ResumeData;
        };
      };

      if (response.status === 401) {
        const nextPath =
          editorOnly
            ? resumeId ?? initialResumeId
              ? `/builder/${resumeId ?? initialResumeId}/editor`
              : "/builder/editor"
            : resumeId
              ? `/builder/${resumeId}`
              : "/builder";
        startTransition(() => {
          router.push(`/login?next=${encodeURIComponent(nextPath)}`);
        });
        return;
      }

      if (!response.ok || !payload.resume) {
        throw new Error(payload.error ?? "Unable to save this resume.");
      }

      const savedResume = payload.resume;

      setResume(savedResume.data);
      setResumeTitle(savedResume.title);
      setResumeId(savedResume.id);
      setSaveMessage("Resume saved.");

      startTransition(() => {
        if (!initialResumeId || initialResumeId !== savedResume.id) {
          router.replace(`/builder/${savedResume.id}`);
        }
        router.refresh();
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save this resume.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <header className="print-hidden mb-5 rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur">
        <div className="grid gap-4 md:grid-cols-[1fr_320px] md:items-end">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-ink">
                {editorOnly ? "Resume Editor" : "Resumint AI Resume Builder"}
              </h1>
              <p className="text-sm text-slate-600">
                {editorOnly
                  ? "Edit the resume data directly, switch between current and tree point views, and save changes."
                  : "One shared JSON schema, three templates, ATS checks, AI-assisted writing, and authenticated resume storage."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="primary" onClick={saveResume} disabled={isSaving}>
                {isSaving ? "Saving..." : resumeId ? "Save Changes" : "Create Resume"}
              </Button>
              {editorOnly && resumeId ? (
                <Button type="button" variant="ghost" onClick={() => router.push(`/builder/${resumeId}`)}>
                  Preview
                </Button>
              ) : null}
              <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
              {!editorOnly ? (
                <>
                  <Button type="button" variant="ghost" onClick={downloadJson}>
                    Download JSON
                  </Button>
                  <Button type="button" variant="secondary" onClick={printResume}>
                    Download PDF
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          <Input
            label="Resume Name"
            value={resumeTitle}
            onChange={(event) => setResumeTitle(event.target.value)}
            placeholder="Untitled Resume"
          />
        </div>

        {saveError ? (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {saveError}
          </p>
        ) : null}

        {saveMessage ? (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {saveMessage}
          </p>
        ) : null}
      </header>

      <section className={editorOnly ? "" : "grid grid-cols-1 gap-4 xl:grid-cols-2"}>
        {!editorOnly ? (
          <aside className="space-y-4">
            <div className="print-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ATS Score</p>
                  <p className="text-3xl font-semibold text-slate-900">{atsResult.score}/100</p>
                </div>
                <div className="h-14 w-14 rounded-full border-4 border-accent bg-accentSoft" />
              </div>
              <ul className="mt-3 space-y-1">
                {atsResult.checks.map((check) => (
                  <li key={check.id} className="text-xs text-slate-600">
                    <span className={check.passed ? "text-emerald-600" : "text-rose-600"}>
                      {check.passed ? "PASS" : "FIX"}
                    </span>{" "}
                    {check.label}: {check.message}
                  </li>
                ))}
              </ul>
            </div>

            <div
              id="resume-preview"
              className="print-preview-only rounded-2xl border border-slate-200 bg-white shadow-panel"
            >
              <TemplateRenderer resume={resume} />
            </div>
          </aside>
        ) : null}

        <section className="print-hidden max-h-[calc(100vh-2.5rem)] space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-panel md:p-4">
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50/70 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Point Editor View
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Keep the current multiline editor or switch points to a visual tree layout.
                  </p>
                  {bulletEditorMode === "tree" ? (
                    <p className="mt-2 text-xs font-medium text-accent">
                      Tree view is shown inside Experience, Projects, and Custom Sections.
                    </p>
                  ) : null}
                </div>

                <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setBulletEditorMode("classic")}
                    className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                      bulletEditorMode === "classic"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Current
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulletEditorMode("tree")}
                    className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                      bulletEditorMode === "tree"
                        ? "bg-accent text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Tree
                  </button>
                </div>
              </div>
            </div>

            <SectionPanel
              title="Template"
              isOpen={open.personal}
              onToggle={() => toggle("personal")}
              rightSlot={
                <select
                  value={resume.meta.template}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      meta: { ...prev.meta, template: event.target.value as ResumeData["meta"]["template"] }
                    }))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                >
                  <option value="ats-classic">ATS Classic</option>
                  <option value="modern-professional">Modern Professional</option>
                  <option value="minimal-clean">Minimal Clean</option>
                </select>
              }
            >
              <div className="grid gap-3 md:grid-cols-2">
                <Input
                  label="First Name"
                  value={resume.personalInfo.firstName}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, firstName: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Last Name"
                  value={resume.personalInfo.lastName}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, lastName: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Title"
                  value={resume.personalInfo.title}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, title: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Email"
                  type="email"
                  value={resume.personalInfo.email}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, email: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Phone"
                  type="tel"
                  value={resume.personalInfo.phone}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, phone: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Location"
                  value={resume.personalInfo.location}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, location: event.target.value }
                    }))
                  }
                />
                <Input
                  label="Website"
                  value={resume.personalInfo.website}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, website: event.target.value }
                    }))
                  }
                />
                <Input
                  label="LinkedIn"
                  value={resume.personalInfo.linkedin}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, linkedin: event.target.value }
                    }))
                  }
                />
                <Input
                  label="GitHub"
                  value={resume.personalInfo.github}
                  onChange={(event) =>
                    setResume((prev) => ({
                      ...prev,
                      personalInfo: { ...prev.personalInfo, github: event.target.value }
                    }))
                  }
                />
              </div>
            </SectionPanel>

            <SectionPanel
              title="Summary"
              isOpen={open.summary}
              onToggle={() => toggle("summary")}
              rightSlot={
                <Button
                  type="button"
                  variant="primary"
                  disabled={busyKey === "summary"}
                  onClick={async () => {
                    setBusyKey("summary");
                    const name = `${resume.personalInfo.firstName} ${resume.personalInfo.lastName}`.trim();
                    const generated = await generateSummary({
                      name,
                      role: resume.personalInfo.title,
                      highlights: resume.experience[0]?.bullets?.[0] ?? ""
                    });
                    setResume((prev) => ({ ...prev, summary: generated }));
                    setBusyKey(null);
                  }}
                >
                  AI Generate
                </Button>
              }
            >
              <TextArea
                label="Professional Summary"
                rows={5}
                value={resume.summary}
                onChange={(event) => setResume((prev) => ({ ...prev, summary: event.target.value }))}
              />
            </SectionPanel>

            <SectionPanel
              title="Experience"
              isOpen={open.experience}
              onToggle={() => toggle("experience")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, experience: [...prev.experience, blankExperience()] }))}
                >
                  Add Experience
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.experience.map((exp, index) => (
                  <article key={exp.id} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Experience #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            experience: reorderArray(prev.experience, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            experience: reorderArray(prev.experience, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.filter((item) => item.id !== exp.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.experience.length - 1}
                      />
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Company"
                        value={exp.company}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, company: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Role"
                        value={exp.role}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, role: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Location"
                        value={exp.location}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, location: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <div className="flex items-end gap-3">
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(event) =>
                              setResume((prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id ? { ...item, current: event.target.checked } : item
                                )
                              }))
                            }
                          />
                          Currently working here
                        </label>
                      </div>
                      <Input
                        label="Start Date"
                        type="month"
                        value={exp.startDate}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, startDate: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="End Date"
                        type="month"
                        value={exp.endDate}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, endDate: event.target.value } : item
                            )
                          }))
                        }
                      />
                    </div>

                    {bulletEditorMode === "tree" ? (
                      <BulletTreeEditor
                        label="Bullets"
                        rootTitle={[exp.role, exp.company].filter(Boolean).join(" @ ") || `Experience #${index + 1}`}
                        rootSubtitle={[exp.location, exp.current ? "Current Role" : ""].filter(Boolean).join(" | ")}
                        bullets={exp.bullets}
                        addLabel="Add Bullet"
                        onChange={(nextBullets) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, bullets: nextBullets } : item
                            )
                          }))
                        }
                      />
                    ) : (
                      <TextArea
                        label="Bullets (one per line)"
                        rows={4}
                        value={exp.bullets.join("\n")}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id
                                ? {
                                    ...item,
                                    bullets: event.target.value
                                      .split("\n")
                                      .map((b) => b.trim())
                                      .filter(Boolean)
                                  }
                                : item
                            )
                          }))
                        }
                      />
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      disabled={busyKey === exp.id}
                      onClick={async () => {
                        setBusyKey(exp.id);
                        const bullets = await generateExperienceBullets({
                          role: exp.role,
                          notes: exp.bullets.join("\n")
                        });
                        setResume((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, bullets } : item
                          )
                        }));
                        setBusyKey(null);
                      }}
                    >
                      AI Rewrite Bullets
                    </Button>
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Education"
              isOpen={open.education}
              onToggle={() => toggle("education")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, education: [...prev.education, blankEducation()] }))}
                >
                  Add Education
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.education.map((item, index) => (
                  <article key={item.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Education #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            education: reorderArray(prev.education, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            education: reorderArray(prev.education, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.filter((edu) => edu.id !== item.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.education.length - 1}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Institution"
                        value={item.institution}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, institution: event.target.value } : edu
                            )
                          }))
                        }
                      />
                      <Input
                        label="Degree"
                        value={item.degree}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, degree: event.target.value } : edu
                            )
                          }))
                        }
                      />
                      <Input
                        label="Location"
                        value={item.location}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, location: event.target.value } : edu
                            )
                          }))
                        }
                      />
                      <Input
                        label="Score"
                        value={item.score}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, score: event.target.value } : edu
                            )
                          }))
                        }
                      />
                      <Input
                        label="Start Date"
                        type="month"
                        value={item.startDate}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, startDate: event.target.value } : edu
                            )
                          }))
                        }
                      />
                      <Input
                        label="End Date"
                        type="month"
                        value={item.endDate}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            education: prev.education.map((edu) =>
                              edu.id === item.id ? { ...edu, endDate: event.target.value } : edu
                            )
                          }))
                        }
                      />
                    </div>
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Skills"
              isOpen={open.skills}
              onToggle={() => toggle("skills")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, skills: [...prev.skills, blankSkillGroup()] }))}
                >
                  Add Skill Group
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.skills.map((group, index) => (
                  <article key={group.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Skill Group #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            skills: reorderArray(prev.skills, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            skills: reorderArray(prev.skills, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            skills: prev.skills.filter((item) => item.id !== group.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.skills.length - 1}
                      />
                    </div>
                    <Input
                      label="Category"
                      value={group.category}
                      onChange={(event) =>
                        setResume((prev) => ({
                          ...prev,
                          skills: prev.skills.map((item) =>
                            item.id === group.id ? { ...item, category: event.target.value } : item
                          )
                        }))
                      }
                    />
                    <Input
                      label="Skills (comma separated)"
                      value={safeJoinComma(group.items)}
                      onChange={(event) =>
                        setResume((prev) => ({
                          ...prev,
                          skills: prev.skills.map((item) =>
                            item.id === group.id
                              ? {
                                  ...item,
                                  items: safeSplitComma(event.target.value)
                                }
                              : item
                          )
                        }))
                      }
                    />
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Projects"
              isOpen={open.projects}
              onToggle={() => toggle("projects")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, projects: [...prev.projects, blankProject()] }))}
                >
                  Add Project
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.projects.map((project, index) => (
                  <article key={project.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Project #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            projects: reorderArray(prev.projects, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            projects: reorderArray(prev.projects, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.filter((item) => item.id !== project.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.projects.length - 1}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Name"
                        value={project.name}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id ? { ...item, name: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Role"
                        value={project.role}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id ? { ...item, role: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Link"
                        type="url"
                        value={project.link}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id ? { ...item, link: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Technologies (comma separated)"
                        value={safeJoinComma(project.technologies)}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id
                                ? { ...item, technologies: safeSplitComma(event.target.value) }
                                : item
                            )
                          }))
                        }
                      />
                    </div>
                    <TextArea
                      label="Description"
                      value={project.description}
                      onChange={(event) =>
                        setResume((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === project.id ? { ...item, description: event.target.value } : item
                          )
                        }))
                      }
                    />
                    {bulletEditorMode === "tree" ? (
                      <BulletTreeEditor
                        label="Bullets"
                        rootTitle={project.name || `Project #${index + 1}`}
                        rootSubtitle={[project.role, safeJoinComma(project.technologies)].filter(Boolean).join(" | ")}
                        bullets={project.bullets}
                        addLabel="Add Bullet"
                        onChange={(nextBullets) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id ? { ...item, bullets: nextBullets } : item
                            )
                          }))
                        }
                      />
                    ) : (
                      <TextArea
                        label="Bullets (one per line)"
                        value={project.bullets.join("\n")}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            projects: prev.projects.map((item) =>
                              item.id === project.id
                                ? {
                                    ...item,
                                    bullets: event.target.value
                                      .split("\n")
                                      .map((line) => line.trim())
                                      .filter(Boolean)
                                  }
                                : item
                            )
                          }))
                        }
                      />
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      disabled={busyKey === `project-${project.id}`}
                      onClick={async () => {
                        setBusyKey(`project-${project.id}`);
                        const text = await generateProjectDescription({
                          name: project.name,
                          notes: [project.description, ...project.bullets].join("\n")
                        });
                        setResume((prev) => ({
                          ...prev,
                          projects: prev.projects.map((item) =>
                            item.id === project.id ? { ...item, description: text } : item
                          )
                        }));
                        setBusyKey(null);
                      }}
                    >
                      AI Generate Description
                    </Button>
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Certifications"
              isOpen={open.certifications}
              onToggle={() => toggle("certifications")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setResume((prev) => ({ ...prev, certifications: [...prev.certifications, blankCertification()] }))
                  }
                >
                  Add Certification
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.certifications.map((cert, index) => (
                  <article key={cert.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Certification #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: reorderArray(prev.certifications, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: reorderArray(prev.certifications, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: prev.certifications.filter((item) => item.id !== cert.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.certifications.length - 1}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Name"
                        value={cert.name}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item) =>
                              item.id === cert.id ? { ...item, name: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item) =>
                              item.id === cert.id ? { ...item, issuer: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Issue Date"
                        type="month"
                        value={cert.issueDate}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item) =>
                              item.id === cert.id ? { ...item, issueDate: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Credential ID"
                        value={cert.credentialId}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            certifications: prev.certifications.map((item) =>
                              item.id === cert.id ? { ...item, credentialId: event.target.value } : item
                            )
                          }))
                        }
                      />
                    </div>
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Achievements"
              isOpen={open.achievements}
              onToggle={() => toggle("achievements")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, achievements: [...prev.achievements, blankAchievement()] }))}
                >
                  Add Achievement
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.achievements.map((item, index) => (
                  <article key={item.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Achievement #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            achievements: reorderArray(prev.achievements, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            achievements: reorderArray(prev.achievements, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            achievements: prev.achievements.filter((ach) => ach.id !== item.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.achievements.length - 1}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Title"
                        value={item.title}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            achievements: prev.achievements.map((ach) =>
                              ach.id === item.id ? { ...ach, title: event.target.value } : ach
                            )
                          }))
                        }
                      />
                      <Input
                        label="Date"
                        type="month"
                        value={item.date}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            achievements: prev.achievements.map((ach) =>
                              ach.id === item.id ? { ...ach, date: event.target.value } : ach
                            )
                          }))
                        }
                      />
                    </div>
                    <TextArea
                      label="Detail"
                      value={item.detail}
                      onChange={(event) =>
                        setResume((prev) => ({
                          ...prev,
                          achievements: prev.achievements.map((ach) =>
                            ach.id === item.id ? { ...ach, detail: event.target.value } : ach
                          )
                        }))
                      }
                    />
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Languages"
              isOpen={open.languages}
              onToggle={() => toggle("languages")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResume((prev) => ({ ...prev, languages: [...prev.languages, blankLanguage()] }))}
                >
                  Add Language
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.languages.map((lang, index) => (
                  <article key={lang.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Language #{index + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            languages: reorderArray(prev.languages, index, index - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            languages: reorderArray(prev.languages, index, index + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            languages: prev.languages.filter((item) => item.id !== lang.id)
                          }))
                        }
                        disableUp={index === 0}
                        disableDown={index === resume.languages.length - 1}
                      />
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Input
                        label="Language"
                        value={lang.name}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            languages: prev.languages.map((item) =>
                              item.id === lang.id ? { ...item, name: event.target.value } : item
                            )
                          }))
                        }
                      />
                      <Input
                        label="Proficiency"
                        value={lang.proficiency}
                        onChange={(event) =>
                          setResume((prev) => ({
                            ...prev,
                            languages: prev.languages.map((item) =>
                              item.id === lang.id ? { ...item, proficiency: event.target.value } : item
                            )
                          }))
                        }
                      />
                    </div>
                  </article>
                ))}
              </div>
            </SectionPanel>

            <SectionPanel
              title="Custom Sections"
              isOpen={open.custom}
              onToggle={() => toggle("custom")}
              rightSlot={
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setResume((prev) => ({ ...prev, customSections: [...prev.customSections, blankCustomSection()] }))
                  }
                >
                  Add Section
                </Button>
              }
            >
              <div className="space-y-3">
                {resume.customSections.map((section, sectionIndex) => (
                  <article key={section.id} className="space-y-3 rounded-2xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Custom Section #{sectionIndex + 1}</p>
                      <ArrayActions
                        onMoveUp={() =>
                          setResume((prev) => ({
                            ...prev,
                            customSections: reorderArray(prev.customSections, sectionIndex, sectionIndex - 1)
                          }))
                        }
                        onMoveDown={() =>
                          setResume((prev) => ({
                            ...prev,
                            customSections: reorderArray(prev.customSections, sectionIndex, sectionIndex + 1)
                          }))
                        }
                        onDelete={() =>
                          setResume((prev) => ({
                            ...prev,
                            customSections: prev.customSections.filter((item) => item.id !== section.id)
                          }))
                        }
                        disableUp={sectionIndex === 0}
                        disableDown={sectionIndex === resume.customSections.length - 1}
                      />
                    </div>

                    <Input
                      label="Section Title"
                      value={section.title}
                      onChange={(event) =>
                        setResume((prev) => ({
                          ...prev,
                          customSections: prev.customSections.map((item) =>
                            item.id === section.id ? { ...item, title: event.target.value } : item
                          )
                        }))
                      }
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          customSections: prev.customSections.map((item) =>
                            item.id === section.id
                              ? { ...item, items: [...item.items, blankCustomSectionItem()] }
                              : item
                          )
                        }))
                      }
                    >
                      Add Item
                    </Button>

                    <div className="space-y-3">
                      {section.items.map((customItem, itemIndex) => (
                        <div key={customItem.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase text-slate-500">
                              Item #{itemIndex + 1}
                            </p>
                            <ArrayActions
                              onMoveUp={() =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: reorderArray(item.items, itemIndex, itemIndex - 1)
                                        }
                                      : item
                                  )
                                }))
                              }
                              onMoveDown={() =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: reorderArray(item.items, itemIndex, itemIndex + 1)
                                        }
                                      : item
                                  )
                                }))
                              }
                              onDelete={() =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.filter((entry) => entry.id !== customItem.id)
                                        }
                                      : item
                                  )
                                }))
                              }
                              disableUp={itemIndex === 0}
                              disableDown={itemIndex === section.items.length - 1}
                            />
                          </div>
                          <div className="grid gap-3 md:grid-cols-2">
                            <Input
                              label="Heading"
                              value={customItem.heading}
                              onChange={(event) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? { ...entry, heading: event.target.value }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                            <Input
                              label="Subheading"
                              value={customItem.subheading}
                              onChange={(event) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? { ...entry, subheading: event.target.value }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                            <Input
                              label="Date"
                              type="month"
                              value={customItem.date}
                              onChange={(event) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? { ...entry, date: event.target.value }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                            <Input
                              label="Location"
                              value={customItem.location}
                              onChange={(event) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? { ...entry, location: event.target.value }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                          </div>
                          {bulletEditorMode === "tree" ? (
                            <BulletTreeEditor
                              label="Bullets"
                              rootTitle={customItem.heading || `Item #${itemIndex + 1}`}
                              rootSubtitle={[customItem.subheading, customItem.location, customItem.date]
                                .filter(Boolean)
                                .join(" | ")}
                              bullets={customItem.bullets}
                              addLabel="Add Point"
                              onChange={(nextBullets) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? {
                                                  ...entry,
                                                  bullets: nextBullets
                                                }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                          ) : (
                            <TextArea
                              label="Bullets (one per line)"
                              value={customItem.bullets.join("\n")}
                              onChange={(event) =>
                                setResume((prev) => ({
                                  ...prev,
                                  customSections: prev.customSections.map((item) =>
                                    item.id === section.id
                                      ? {
                                          ...item,
                                          items: item.items.map((entry) =>
                                            entry.id === customItem.id
                                              ? {
                                                  ...entry,
                                                  bullets: event.target.value
                                                    .split("\n")
                                                    .map((line) => line.trim())
                                                    .filter(Boolean)
                                                }
                                              : entry
                                          )
                                        }
                                      : item
                                  )
                                }))
                              }
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </SectionPanel>
        </section>
      </section>
    </div>
  );
}
