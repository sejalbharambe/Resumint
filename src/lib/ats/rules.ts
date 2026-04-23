import type { ATSCheck, ATSScoreResult, ResumeData } from "@/types/resume";

function hasContactInfo(resume: ResumeData): ATSCheck {
  const p = resume.personalInfo;
  const passed = Boolean(p.email && p.phone && p.location);
  return {
    id: "contact",
    label: "Contact information is complete",
    passed,
    weight: 15,
    message: passed
      ? "Core contact info looks complete."
      : "Include email, phone, and location in personal info."
  };
}

function hasStrongSummary(resume: ResumeData): ATSCheck {
  const length = resume.summary.trim().length;
  const passed = length >= 120 && length <= 600;
  return {
    id: "summary",
    label: "Summary length is ATS-friendly",
    passed,
    weight: 10,
    message: passed
      ? "Summary has an effective length."
      : "Keep summary between 120 and 600 characters."
  };
}

function hasExperienceBullets(resume: ResumeData): ATSCheck {
  const passed = resume.experience.some((exp) => exp.bullets.length >= 2);
  return {
    id: "experience-bullets",
    label: "Experience has measurable bullets",
    passed,
    weight: 20,
    message: passed
      ? "Experience entries include enough bullet detail."
      : "Add at least 2 bullets to one or more experience items."
  };
}

function hasActionVerbStart(resume: ResumeData): ATSCheck {
  const actionRegex =
    /^(Built|Led|Created|Improved|Reduced|Increased|Designed|Implemented|Optimized|Developed)\b/i;
  const allBullets = resume.experience.flatMap((exp) => exp.bullets);
  const passed = allBullets.length > 0 && allBullets.some((bullet) => actionRegex.test(bullet));
  return {
    id: "action-verbs",
    label: "Bullets start with action verbs",
    passed,
    weight: 10,
    message: passed
      ? "Action-driven language detected."
      : "Start bullets with strong action verbs like Built, Led, or Optimized."
  };
}

function hasSkillsCoverage(resume: ResumeData): ATSCheck {
  const skillCount = resume.skills.reduce((acc, group) => acc + group.items.length, 0);
  const passed = skillCount >= 8;
  return {
    id: "skills",
    label: "Skill coverage is sufficient",
    passed,
    weight: 10,
    message: passed
      ? "Skill breadth is good."
      : "List at least 8 targeted skills across categories."
  };
}

function hasEducation(resume: ResumeData): ATSCheck {
  const passed = resume.education.length > 0;
  return {
    id: "education",
    label: "Education section present",
    passed,
    weight: 8,
    message: passed
      ? "Education section present."
      : "Add at least one education entry."
  };
}

function hasProjectsOrCerts(resume: ResumeData): ATSCheck {
  const passed = resume.projects.length > 0 || resume.certifications.length > 0;
  return {
    id: "projects-certs",
    label: "Projects or certifications included",
    passed,
    weight: 8,
    message: passed
      ? "Supplemental sections improve discoverability."
      : "Add projects and/or certifications to strengthen profile."
  };
}

function hasDateConsistency(resume: ResumeData): ATSCheck {
  const hasBadDates = resume.experience.some(
    (exp) => Boolean(exp.startDate) && Boolean(exp.endDate) && exp.endDate < exp.startDate
  );
  const passed = !hasBadDates;
  return {
    id: "dates",
    label: "Date order is consistent",
    passed,
    weight: 9,
    message: passed
      ? "Date ranges look consistent."
      : "One or more entries have an end date before the start date."
  };
}

function hasRoleCoverage(resume: ResumeData): ATSCheck {
  const passed = resume.experience.every((exp) => exp.company && exp.role);
  return {
    id: "role-coverage",
    label: "Experience titles and companies filled",
    passed,
    weight: 10,
    message: passed
      ? "Experience records have title and company."
      : "Complete missing role/company fields in experience."
  };
}

export function calculateATSScore(resume: ResumeData): ATSScoreResult {
  const checks: ATSCheck[] = [
    hasContactInfo(resume),
    hasStrongSummary(resume),
    hasExperienceBullets(resume),
    hasActionVerbStart(resume),
    hasSkillsCoverage(resume),
    hasEducation(resume),
    hasProjectsOrCerts(resume),
    hasDateConsistency(resume),
    hasRoleCoverage(resume)
  ];

  const total = checks.reduce((acc, check) => acc + check.weight, 0);
  const gained = checks.reduce((acc, check) => acc + (check.passed ? check.weight : 0), 0);
  const score = Math.round((gained / total) * 100);

  return {
    score,
    checks
  };
}
