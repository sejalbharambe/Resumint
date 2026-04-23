export type ResumeTemplate = "ats-classic" | "modern-professional" | "minimal-clean";

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  score: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  link: string;
  technologies: string[];
  description: string;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  date: string;
  detail: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface CustomSectionItem {
  id: string;
  heading: string;
  subheading: string;
  date: string;
  location: string;
  bullets: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  languages: LanguageItem[];
  customSections: CustomSection[];
  meta: {
    template: ResumeTemplate;
  };
}

export interface ResumeSummaryRecord {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeDocument extends ResumeSummaryRecord {
  data: ResumeData;
}

export interface ATSCheck {
  id: string;
  label: string;
  passed: boolean;
  weight: number;
  message: string;
}

export interface ATSScoreResult {
  score: number;
  checks: ATSCheck[];
}
