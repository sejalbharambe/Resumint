import { createId } from "@/lib/resume/id";
import type { ResumeData } from "@/types/resume";

export const defaultResumeData: ResumeData = {
  personalInfo: {
    firstName: "Alex",
    lastName: "Morgan",
    title: "Senior Product Engineer",
    email: "alex.morgan@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    website: "alexmorgan.dev",
    linkedin: "linkedin.com/in/alexmorgan",
    github: "github.com/alexmorgan"
  },
  summary:
    "Product-focused software engineer with 7+ years of experience building high-impact web platforms. Skilled in shipping resilient frontend and backend systems, mentoring teams, and improving delivery speed without sacrificing quality.",
  experience: [
    {
      id: createId("exp"),
      company: "Nimbus Labs",
      role: "Senior Software Engineer",
      location: "San Francisco, CA",
      startDate: "2021-02",
      endDate: "",
      current: true,
      bullets: [
        "Led migration to Next.js architecture, reducing page load time by 42%.",
        "Partnered with product and design to launch onboarding revamp that improved activation by 18%.",
        "Introduced CI quality gates that reduced production incidents by 30%."
      ]
    }
  ],
  education: [
    {
      id: createId("edu"),
      institution: "University of California, Berkeley",
      degree: "B.S. in Computer Science",
      location: "Berkeley, CA",
      startDate: "2012-08",
      endDate: "2016-05",
      score: "GPA: 3.8/4.0"
    }
  ],
  skills: [
    {
      id: createId("skill"),
      category: "Programming",
      items: ["TypeScript", "JavaScript", "Python", "SQL"]
    },
    {
      id: createId("skill"),
      category: "Frameworks",
      items: ["Next.js", "React", "Node.js", "Tailwind CSS"]
    }
  ],
  projects: [
    {
      id: createId("proj"),
      name: "Workflow Analytics Platform",
      role: "Lead Engineer",
      link: "workflow-analytics.dev",
      technologies: ["Next.js", "PostgreSQL", "Redis"],
      description:
        "Built an analytics dashboard to help operations teams identify bottlenecks and automate repetitive process steps.",
      bullets: [
        "Designed event ingestion pipeline processing 10M+ events/day.",
        "Implemented role-based access and audit logging for enterprise compliance."
      ]
    }
  ],
  certifications: [
    {
      id: createId("cert"),
      name: "AWS Certified Developer - Associate",
      issuer: "Amazon Web Services",
      issueDate: "2023-07",
      credentialId: "AWS-DEV-12345"
    }
  ],
  achievements: [
    {
      id: createId("ach"),
      title: "Top Performer Award",
      date: "2024-12",
      detail: "Recognized for cross-functional leadership and delivery excellence."
    }
  ],
  languages: [
    {
      id: createId("lang"),
      name: "English",
      proficiency: "Native"
    },
    {
      id: createId("lang"),
      name: "Spanish",
      proficiency: "Professional"
    }
  ],
  customSections: [],
  meta: {
    template: "ats-classic"
  }
};
