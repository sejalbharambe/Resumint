import { notFound, redirect } from "next/navigation";
import { ResumeBuilder } from "@/components/builder/ResumeBuilder";
import { AppHeader } from "@/components/layout/AppHeader";
import { getSessionUser } from "@/lib/auth/session";
import { getResumeForUser } from "@/lib/resumes/service";

interface BuilderEditorPageProps {
  params: Promise<{
    resumeId: string;
  }>;
}

export default async function BuilderEditorPage({ params }: BuilderEditorPageProps) {
  const user = await getSessionUser();
  const { resumeId } = await params;

  if (!user) {
    redirect(`/login?next=/builder/${resumeId}/editor`);
  }

  const resume = await getResumeForUser(resumeId, user.id);

  if (!resume) {
    notFound();
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1580px]">
        <AppHeader active="builder" />
        <ResumeBuilder
          initialResume={resume.data}
          initialTitle={resume.title}
          initialResumeId={resume.id}
          editorOnly
        />
      </div>
    </main>
  );
}
