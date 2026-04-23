import { ContactLine, FullName, SectionTitle } from "@/components/templates/templates/shared";
import type { ResumeData } from "@/types/resume";

export function MinimalCleanTemplate({ resume }: { resume: ResumeData }) {
  return (
    <div className="space-y-6 bg-white p-8 text-sm text-slate-900">
      <header className="space-y-2">
        <FullName resume={resume} />
        <p className="text-sm text-slate-600">{resume.personalInfo.title}</p>
        <ContactLine resume={resume} />
      </header>

      <section className="space-y-2">
        <SectionTitle text="Summary" />
        <p>{resume.summary}</p>
      </section>

      <section className="space-y-3">
        <SectionTitle text="Experience" />
        {resume.experience.map((item) => (
          <article key={item.id} className="space-y-1">
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold">
                {item.role} at {item.company}
              </p>
              <p className="text-xs text-slate-500">
                {item.startDate} - {item.current ? "Present" : item.endDate}
              </p>
            </div>
            <ul className="list-disc space-y-1 pl-5">
              {item.bullets.map((bullet, idx) => (
                <li key={`${item.id}-b-${idx}`}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="space-y-2">
        <SectionTitle text="Projects" />
        {resume.projects.map((project) => (
          <article key={project.id} className="space-y-1">
            <p className="font-semibold">{project.name}</p>
            <p>{project.description}</p>
          </article>
        ))}
      </section>

      <section className="space-y-2">
        <SectionTitle text="Skills" />
        <p>{resume.skills.flatMap((group) => group.items).join(" | ")}</p>
      </section>

      {resume.education.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Education" />
          {resume.education.map((item) => (
            <article key={item.id}>
              <p className="font-semibold">{item.degree}</p>
              <p className="text-xs text-slate-600">
                {item.institution} | {item.startDate} - {item.endDate}
              </p>
            </article>
          ))}
        </section>
      ) : null}

      {resume.certifications.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Certifications" />
          <ul className="list-disc pl-5">
            {resume.certifications.map((item) => (
              <li key={item.id}>
                {item.name} - {item.issuer}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {resume.customSections.map((section) => (
        <section key={section.id} className="space-y-2">
          <SectionTitle text={section.title} />
          {section.items.map((item) => (
            <article key={item.id}>
              <p className="font-semibold">{item.heading}</p>
              <p className="text-xs text-slate-600">{item.subheading}</p>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
