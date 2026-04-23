import { ContactLine, FullName, SectionTitle } from "@/components/templates/templates/shared";
import type { ResumeData } from "@/types/resume";

export function ATSClassicTemplate({ resume }: { resume: ResumeData }) {
  return (
    <div className="space-y-4 bg-white p-8 text-[13px] leading-5 text-black">
      <header className="space-y-1 text-center">
        <FullName resume={resume} />
        <p className="text-sm">{resume.personalInfo.title}</p>
        <ContactLine resume={resume} />
      </header>

      <section className="space-y-2">
        <SectionTitle text="Professional Summary" />
        <p>{resume.summary}</p>
      </section>

      <section className="space-y-2">
        <SectionTitle text="Experience" />
        <div className="space-y-3">
          {resume.experience.map((item) => (
            <article key={item.id} className="space-y-1">
              <div className="flex items-start justify-between gap-4">
                <p className="font-semibold">
                  {item.role} | {item.company}
                </p>
                <p className="text-xs text-slate-600">
                  {item.startDate} - {item.current ? "Present" : item.endDate}
                </p>
              </div>
              <p className="text-xs text-slate-600">{item.location}</p>
              <ul className="list-disc space-y-1 pl-5">
                {item.bullets.map((bullet, idx) => (
                  <li key={`${item.id}-${idx}`}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <SectionTitle text="Education" />
        {resume.education.map((item) => (
          <article key={item.id} className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold">{item.degree}</p>
              <p>
                {item.institution} | {item.location}
              </p>
              <p className="text-xs text-slate-600">{item.score}</p>
            </div>
            <p className="text-xs text-slate-600">
              {item.startDate} - {item.endDate}
            </p>
          </article>
        ))}
      </section>

      <section className="space-y-2">
        <SectionTitle text="Skills" />
        <div className="space-y-1">
          {resume.skills.map((group) => (
            <p key={group.id}>
              <span className="font-semibold">{group.category}: </span>
              {group.items.join(", ")}
            </p>
          ))}
        </div>
      </section>

      {resume.projects.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Projects" />
          <div className="space-y-3">
            {resume.projects.map((project) => (
              <article key={project.id} className="space-y-1">
                <p className="font-semibold">
                  {project.name} {project.link ? `| ${project.link}` : ""}
                </p>
                <p>{project.description}</p>
                <ul className="list-disc space-y-1 pl-5">
                  {project.bullets.map((bullet, idx) => (
                    <li key={`${project.id}-b-${idx}`}>{bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {resume.certifications.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Certifications" />
          <ul className="space-y-1">
            {resume.certifications.map((cert) => (
              <li key={cert.id}>
                <span className="font-semibold">{cert.name}</span> - {cert.issuer} ({cert.issueDate})
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {resume.achievements.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Achievements" />
          <ul className="list-disc space-y-1 pl-5">
            {resume.achievements.map((item) => (
              <li key={item.id}>
                <span className="font-semibold">{item.title}</span>: {item.detail}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {resume.languages.length > 0 ? (
        <section className="space-y-2">
          <SectionTitle text="Languages" />
          <p>{resume.languages.map((lang) => `${lang.name} (${lang.proficiency})`).join(", ")}</p>
        </section>
      ) : null}

      {resume.customSections.map((section) => (
        <section key={section.id} className="space-y-2">
          <SectionTitle text={section.title} />
          <div className="space-y-2">
            {section.items.map((item) => (
              <article key={item.id} className="space-y-1">
                <div className="flex items-start justify-between">
                  <p className="font-semibold">
                    {item.heading}
                    {item.subheading ? ` | ${item.subheading}` : ""}
                  </p>
                  <p className="text-xs text-slate-600">{item.date}</p>
                </div>
                <p className="text-xs text-slate-600">{item.location}</p>
                <ul className="list-disc space-y-1 pl-5">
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
