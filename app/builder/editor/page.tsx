import { redirect } from "next/navigation";
import { ResumeBuilder } from "@/components/builder/ResumeBuilder";
import { AppHeader } from "@/components/layout/AppHeader";
import { getSessionUser } from "@/lib/auth/session";
import { defaultResumeData } from "@/lib/resume/defaults";

export default async function BuilderEditorCreatePage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?next=/builder/editor");
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1580px]">
        <AppHeader active="builder" />
        <ResumeBuilder initialResume={defaultResumeData} initialTitle="Untitled Resume" editorOnly />
      </div>
    </main>
  );
}
