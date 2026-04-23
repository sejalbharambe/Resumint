import { ContactLine, FullName, SectionTitle } from "@/components/templates/templates/shared";
import type { ResumeData } from "@/types/resume";

export function ModernProfessionalTemplate({ resume }: { resume: ResumeData }) {
  return (
    <div className="space-y-6 bg-white p-8 text-sm text-slate-800">
      <header className="rounded-2xl bg-slate-900 p-6 text-white">
        <FullName resume={resume} />
        <p className="mt-1 text-sm font-medium text-slate-200">{resume.personalInfo.title}</p>
        <div className="mt-2 text-xs text-slate-300">
          <ContactLine resume={resume} />
        </div>
      </header>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <section className="space-y-2">
            <SectionTitle text="Summary" />
            <p>{resume.summary}</p>
          </section>

          <section className="space-y-2">
            <SectionTitle text="Experience" />
            <div className="space-y-4">
              {resume.experience.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.role}</p>
                      <p className="text-xs text-slate-600">
                        {item.company} | {item.location}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {item.startDate} - {item.current ? "Present" : item.endDate}
                    </p>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {item.bullets.map((bullet, idx) => (
                      <li key={`${item.id}-${idx}`}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="space-y-2">
            <SectionTitle text="Skills" />
            <div className="space-y-2">
              {resume.skills.map((group) => (
                <article key={group.id} className="rounded-lg bg-slate-100 p-2">
                  <p className="text-xs font-semibold uppercase tracking-wide">{group.category}</p>
                  <p className="text-xs">{group.items.join(", ")}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <SectionTitle text="Education" />
            {resume.education.map((item) => (
              <article key={item.id} className="text-xs">
                <p className="font-semibold">{item.degree}</p>
                <p>{item.institution}</p>
                <p className="text-slate-600">
                  {item.startDate} - {item.endDate}
                </p>
              </article>
            ))}
          </section>

          {resume.certifications.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle text="Certifications" />
              {resume.certifications.map((cert) => (
                <article key={cert.id} className="text-xs">
                  <p className="font-semibold">{cert.name}</p>
                  <p>{cert.issuer}</p>
                </article>
              ))}
            </section>
          ) : null}

          {resume.languages.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle text="Languages" />
              <p className="text-xs">
                {resume.languages.map((lang) => `${lang.name} (${lang.proficiency})`).join(", ")}
              </p>
            </section>
          ) : null}
        </aside>
      </div>

      {resume.projects.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Projects" />
          <div className="grid gap-3 md:grid-cols-2">
            {resume.projects.map((project) => (
              <article key={project.id} className="rounded-xl border border-slate-200 p-3">
                <p className="font-semibold">{project.name}</p>
                <p className="text-xs text-slate-600">{project.technologies.join(", ")}</p>
                <p className="mt-1 text-xs">{project.description}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {resume.customSections.map((section) => (
        <section key={section.id} className="space-y-2">
          <SectionTitle text={section.title} />
          <div className="space-y-2">
            {section.items.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                <p className="font-semibold">{item.heading}</p>
                <p className="text-slate-600">{item.subheading}</p>
                <ul className="mt-1 list-disc pl-4">
                  {item.bullets.map((bullet, idx) => (
                    <li key={`${item.id}-${idx}`}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
