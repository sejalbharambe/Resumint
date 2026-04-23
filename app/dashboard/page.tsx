import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { Button } from "@/components/common/FormControls";
import { ResumePreviewCanvas } from "@/components/templates/ResumePreviewCanvas";
import { getSessionUser } from "@/lib/auth/session";
import { deleteResumeForUser, listResumeDocumentsForUser } from "@/lib/resumes/service";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  async function deleteAction(formData: FormData) {
    "use server";

    const currentUser = await getSessionUser();

    if (!currentUser) {
      redirect("/login?next=/dashboard");
    }

    const resumeId = formData.get("resumeId");

    if (typeof resumeId !== "string" || !resumeId) {
      return;
    }

    await deleteResumeForUser(resumeId, currentUser.id);
    revalidatePath("/dashboard");
  }

  const resumes = await listResumeDocumentsForUser(user.id);

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-7xl">
        <AppHeader active="dashboard" />

        <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Dashboard</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Resume Workspace</h2>
              <p className="mt-2 text-sm text-slate-600">
                Start a new resume from a template, then return here to open the preview or editor any time.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:items-start">
              <Link
                href="/builder"
                className="inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Create Resume
              </Link>
              <Link
                href="/builder/editor"
                className="inline-flex rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Editor
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-panel backdrop-blur md:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Saved Resumes</p>
              <h3 className="mt-1 text-2xl font-semibold text-slate-950">Your generated resumes</h3>
            </div>
            <p className="text-sm text-slate-500">{resumes.length} total</p>
          </div>

          <div className="mt-6">
            {resumes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-600">
                No resumes saved yet. Click `Create Resume` above to select a template and generate your first one.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {resumes.map((resume) => (
                  <article
                    key={resume.id}
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <ResumePreviewCanvas
                      resume={resume.data}
                      scale={0.41}
                      frameClassName="mx-auto h-[476px] max-w-[336px] bg-slate-100"
                    />

                    <div className="mt-4 space-y-1">
                      <h4 className="text-lg font-semibold text-slate-950">{resume.title}</h4>
                      <p className="text-sm text-slate-500">Updated {formatDate(resume.updatedAt)}</p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link
                        href={`/builder/${resume.id}`}
                        className="inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        View
                      </Link>
                      <form action={deleteAction}>
                        <input type="hidden" name="resumeId" value={resume.id} />
                        <Button type="submit" variant="danger">
                          Delete
                        </Button>
                      </form>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
