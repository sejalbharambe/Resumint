"use client";

import { startTransition, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/common/FormControls";
import { ResumePreviewCanvas } from "@/components/templates/ResumePreviewCanvas";
import { defaultResumeData } from "@/lib/resume/defaults";
import type { ResumeData, ResumeTemplate } from "@/types/resume";

const templates: Array<{
  id: ResumeTemplate;
  name: string;
  description: string;
}> = [
  {
    id: "ats-classic",
    name: "ATS Classic",
    description: "Structured and recruiter-friendly for standard applications."
  },
  {
    id: "modern-professional",
    name: "Modern Professional",
    description: "Balanced visual polish with strong readability."
  },
  {
    id: "minimal-clean",
    name: "Minimal Clean",
    description: "Simple and clean with a softer presentation."
  }
];

function cloneResumeData(data: ResumeData): ResumeData {
  return JSON.parse(JSON.stringify(data)) as ResumeData;
}

function getDefaultTitle(data: ResumeData) {
  const fullName = `${data.personalInfo.firstName} ${data.personalInfo.lastName}`.trim();

  if (fullName) {
    return `${fullName}'s Resume`;
  }

  return "Untitled Resume";
}

export function ResumeCreator() {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate | null>(null);
  const [resumeTitle, setResumeTitle] = useState(getDefaultTitle(defaultResumeData));
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const previewResume = useMemo(() => {
    if (!selectedTemplate) {
      return null;
    }

    const nextResume = cloneResumeData(defaultResumeData);
    nextResume.meta.template = selectedTemplate;
    return nextResume;
  }, [selectedTemplate]);

  async function handleSave() {
    if (!previewResume) {
      setSaveError("Select a template first.");
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const response = await fetch("/api/resumes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: resumeTitle,
          data: previewResume
        })
      });

      const payload = (await response.json()) as {
        error?: string;
        resume?: {
          id: string;
        };
      };

      if (response.status === 401) {
        startTransition(() => {
          router.push("/login?next=/builder");
        });
        return;
      }

      if (!response.ok || !payload.resume) {
        throw new Error(payload.error ?? "Unable to save this resume.");
      }

      startTransition(() => {
        router.push(`/builder/${payload.resume?.id}`);
        router.refresh();
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save this resume.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Create Resume</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Pick a template and generate the resume preview
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Choose one template first. After that the resume preview appears below and you can save it to your dashboard.
            </p>
          </div>

          <div className="w-full max-w-sm">
            <Input
              label="Resume Name"
              value={resumeTitle}
              onChange={(event) => setResumeTitle(event.target.value)}
              placeholder="Untitled Resume"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {templates.map((template) => {
            const isSelected = selectedTemplate === template.id;

            return (
              <button
                key={template.id}
                type="button"
                onClick={() => setSelectedTemplate(template.id)}
                className={`rounded-3xl border p-5 text-left transition ${
                  isSelected
                    ? "border-accent bg-cyan-50 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-950">{template.name}</h3>
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                      isSelected ? "bg-accent text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isSelected ? "OK" : "o"}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{template.description}</p>
              </button>
            );
          })}
        </div>

        {saveError ? (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {saveError}
          </p>
        ) : null}
      </section>

      {previewResume ? (
        <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Generated Resume</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-950">{resumeTitle || "Untitled Resume"}</h3>
              <p className="mt-1 text-sm text-slate-600">
                Save this version to add it to your dashboard and unlock the editor page.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
              <Button type="button" variant="primary" disabled={isSaving} onClick={handleSave}>
                {isSaving ? "Saving..." : "Save Resume"}
              </Button>
            </div>
          </div>

          <div className="mt-6">
            <ResumePreviewCanvas
              resume={previewResume}
              frameClassName="mx-auto max-w-[820px] bg-slate-100"
            />
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-600">
          Select any template above to generate the resume preview.
        </section>
      )}
    </div>
  );
}
