import { redirect } from "next/navigation";
import { ResumeCreator } from "@/components/builder/ResumeCreator";
import { AppHeader } from "@/components/layout/AppHeader";
import { getSessionUser } from "@/lib/auth/session";

export default async function BuilderPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?next=/builder");
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1580px]">
        <AppHeader active="builder" />
        <ResumeCreator />
      </div>
    </main>
  );
}
