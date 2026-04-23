import Image from "next/image";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";

const highlights = [
  {
    label: "Guided Builder",
    title: "Structured editing without layout guesswork.",
    description:
      "Work through every resume section with focused controls, while the preview stays aligned with the final output."
  },
  {
    label: "AI Assistance",
    title: "Generate better wording when you need it.",
    description:
      "Use AI for summaries, project descriptions, and experience bullets, then refine every line before export."
  },
  {
    label: "Private Workspace",
    title: "Every resume stays scoped to its owner.",
    description:
      "Authentication, user-owned records, and server-side checks keep each workspace separated and secure."
  }
];

const metrics = [
  { value: "3", label: "resume templates ready for export" },
  { value: "ATS", label: "checks built directly into the workflow" },
  { value: "1", label: "workspace per user with protected data access" }
];

const workflow = [
  {
    step: "01",
    title: "Start with a clean structure",
    description:
      "Create a new resume from a consistent schema that already understands core sections, custom sections, and ordering."
  },
  {
    step: "02",
    title: "Improve wording with AI support",
    description:
      "Generate stronger summaries and bullets, then keep manual control over the final content before publishing."
  },
  {
    step: "03",
    title: "Review with ATS context",
    description:
      "Catch missing details, improve readability, and iterate against rule-based feedback before you export."
  },
  {
    step: "04",
    title: "Export and manage versions",
    description:
      "Save drafts to your private dashboard, reopen them later, and print or export when the resume is ready."
  }
];

const audience = [
  "Students preparing their first serious applications.",
  "Working professionals updating resumes for new roles.",
  "Freelancers and consultants managing multiple tailored versions."
];

const footerLinks = [
  { label: "Product", href: "#product" },
  { label: "Workflow", href: "#workflow" },
  { label: "About", href: "#about" },
  { label: "Dashboard", href: "/dashboard" }
];

export default async function HomePage() {
  const user = await getSessionUser();
  const primaryHref = user ? "/dashboard" : "/signup";
  const secondaryHref = user ? "/builder" : "/login";
  const primaryLabel = user ? "Open Dashboard" : "Create Account";
  const secondaryLabel = user ? "Open Builder" : "Log In";

  return (
    <main className="min-h-screen px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="rounded-[2rem] border border-white/70 bg-white/80 px-5 py-4 shadow-panel backdrop-blur md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <Image
                src="/resumint-page-logo.png"
                alt="Resumint logo"
                width={56}
                height={56}
                className="h-14 w-14 rounded-2xl object-contain"
                priority
              />
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-teal-700">Resumint</p>
                <p className="text-sm text-slate-600">
                  AI-assisted resume writing with structured editing and private workspaces.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <nav className="flex flex-wrap gap-2 text-sm text-slate-600">
                <Link href="#product" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                  Product
                </Link>
                <Link href="#workflow" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                  Workflow
                </Link>
                <Link href="#about" className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                  About
                </Link>
              </nav>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={secondaryHref}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  {secondaryLabel}
                </Link>
                <Link
                  href={primaryHref}
                  className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  {primaryLabel}
                </Link>
              </div>
            </div>
          </div>
        </header>

        <section className="overflow-hidden rounded-[2.25rem] border border-slate-200 bg-white/90 shadow-panel backdrop-blur">
          <div className="grid gap-10 px-6 py-8 md:grid-cols-[1.1fr_0.9fr] md:px-10 md:py-12">
            <div className="space-y-7">
              <div className="space-y-4">
                <div className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">
                  Professional Resume Workspace
                </div>
                <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 md:text-6xl">
                  Build polished resumes with a workflow that stays clear, fast, and practical.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                  Resumint combines structured resume editing, AI writing support, ATS guidance, and private account-based
                  storage so you can move from draft to final version with less friction.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={primaryHref}
                  className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  {primaryLabel}
                </Link>
                <Link
                  href="#product"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Explore Features
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {metrics.map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-2xl font-semibold text-slate-950">{metric.value}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 -translate-y-2 translate-x-2 rounded-[2rem] bg-gradient-to-br from-teal-100 via-white to-slate-200" />
              <div className="relative rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-slate-50 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-300">Inside The Product</p>
                    <h2 className="mt-2 text-2xl font-semibold">A focused workflow for serious resume writing.</h2>
                  </div>
                  <div className="flex gap-2">
                    <span className="h-3 w-3 rounded-full bg-rose-300" />
                    <span className="h-3 w-3 rounded-full bg-amber-300" />
                    <span className="h-3 w-3 rounded-full bg-emerald-300" />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-200">Resume Draft</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Product Marketing Manager</p>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                        ATS Ready
                      </span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-800/80 p-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Summary</p>
                        <p className="mt-2 text-sm leading-6 text-slate-200">
                          AI-assisted refinement for concise, role-specific positioning.
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-800/80 p-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Experience</p>
                        <p className="mt-2 text-sm leading-6 text-slate-200">
                          Bullet suggestions shaped for outcomes, clarity, and stronger phrasing.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Workspace Benefits</p>
                      <div className="mt-3 space-y-3">
                        {highlights.map((highlight) => (
                          <div key={highlight.label} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">{highlight.label}</p>
                            <p className="mt-2 text-sm leading-6 text-slate-200">{highlight.title}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Why Teams And Individuals Prefer It</p>
                      <div className="mt-4 space-y-4">
                        <div className="rounded-xl bg-white/5 p-4">
                          <p className="text-sm font-medium text-white">Fast iteration without losing structure</p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            Keep content, hierarchy, and formatting aligned while editing sections independently.
                          </p>
                        </div>
                        <div className="rounded-xl bg-white/5 p-4">
                          <p className="text-sm font-medium text-white">Private accounts with saved progress</p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            Sign in with email or Google, reopen drafts later, and manage versions from your dashboard.
                          </p>
                        </div>
                        <div className="rounded-xl bg-white/5 p-4">
                          <p className="text-sm font-medium text-white">Output that stays readable and practical</p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            Export resumes built for professional review, not just visually attractive layouts.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="product" className="grid gap-4 md:grid-cols-3">
          {highlights.map((highlight) => (
            <article key={highlight.label} className="rounded-[1.75rem] border border-slate-200 bg-white/85 p-6 shadow-panel backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-700">{highlight.label}</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{highlight.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{highlight.description}</p>
            </article>
          ))}
        </section>

        <section id="workflow" className="rounded-[2rem] border border-slate-200 bg-white/90 px-6 py-8 shadow-panel backdrop-blur md:px-8 md:py-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Workflow</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
              A clear process from first draft to application-ready resume.
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              The product is designed to keep the work practical: start with structure, improve content, review with ATS
              guidance, and manage versions in one place.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {workflow.map((item) => (
              <article key={item.step} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal-700">{item.step}</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="grid gap-4 md:grid-cols-[1fr_0.9fr]">
          <article className="rounded-[2rem] border border-slate-200 bg-slate-950 p-6 text-slate-50 shadow-panel md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-300">About Resumint</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">Built to keep resume writing structured and credible.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              Resumint is for people who want the speed of AI assistance without turning resume writing into a black box.
              It keeps editing structured, preserves user ownership over data, and helps you produce versions that are easier
              to review, refine, and submit confidently.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {audience.map((item) => (
                <div key={item} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <p className="text-sm leading-6 text-slate-200">{item}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-panel backdrop-blur md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">What The Homepage Covers</p>
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <h3 className="text-lg font-semibold text-slate-950">Product value</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Clear explanation of the builder, AI support, ATS scoring, and account-based storage.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <h3 className="text-lg font-semibold text-slate-950">About section</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Added audience context so the page feels like a product site, not just a placeholder hero.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <h3 className="text-lg font-semibold text-slate-950">Footer navigation</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Added quick links, repeat CTA access, and a cleaner closing section for credibility.
                </p>
              </div>
            </div>
          </article>
        </section>

        <footer className="rounded-[2rem] border border-slate-200 bg-white/85 px-6 py-6 shadow-panel backdrop-blur md:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Footer</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">Create stronger resumes with less friction.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Use a structured builder, AI-assisted writing, ATS review, and private saved workspaces in one product flow.
              </p>
            </div>

            <div className="flex flex-col gap-4 md:items-end">
              <div className="flex flex-wrap gap-2 text-sm text-slate-600">
                {footerLinks.map((link) => (
                  <Link key={link.label} href={link.href} className="rounded-full px-3 py-2 transition hover:bg-slate-100 hover:text-slate-900">
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={secondaryHref}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  {secondaryLabel}
                </Link>
                <Link
                  href={primaryHref}
                  className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  {primaryLabel}
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
