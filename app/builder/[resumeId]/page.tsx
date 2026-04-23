import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { ResumePreviewCanvas } from "@/components/templates/ResumePreviewCanvas";
import { getSessionUser } from "@/lib/auth/session";
import { getResumeForUser } from "@/lib/resumes/service";

interface BuilderDetailPageProps {
  params: Promise<{
    resumeId: string;
  }>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function BuilderDetailPage({ params }: BuilderDetailPageProps) {
  const user = await getSessionUser();
  const { resumeId } = await params;

  if (!user) {
    redirect(`/login?next=/builder/${resumeId}`);
  }

  const resume = await getResumeForUser(resumeId, user.id);

  if (!resume) {
    notFound();
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1580px]">
        <AppHeader active="builder" />

        <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur md:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Saved Resume</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{resume.title}</h2>
              <p className="mt-2 text-sm text-slate-600">
                Updated {formatDate(resume.updatedAt)}. Use the editor when you want to change the underlying resume data.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard"
                className="inline-flex rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Dashboard
              </Link>
              <Link
                href={`/builder/${resume.id}/editor`}
                className="inline-flex rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Editor
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <ResumePreviewCanvas
              resume={resume.data}
              frameClassName="mx-auto max-w-[820px] bg-slate-100"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
