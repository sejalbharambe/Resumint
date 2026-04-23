import { prisma } from "@/lib/db";
import { defaultResumeData } from "@/lib/resume/defaults";
import type { ResumeData } from "@/types/resume";
import { z } from "zod";

const personalInfoSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  title: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  website: z.string(),
  linkedin: z.string(),
  github: z.string()
});

const experienceItemSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  current: z.boolean(),
  bullets: z.array(z.string())
});

const educationItemSchema = z.object({
  id: z.string(),
  institution: z.string(),
  degree: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  score: z.string()
});

const skillGroupSchema = z.object({
  id: z.string(),
  category: z.string(),
  items: z.array(z.string())
});

const projectItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  link: z.string(),
  technologies: z.array(z.string()),
  description: z.string(),
  bullets: z.array(z.string())
});

const certificationItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  issueDate: z.string(),
  credentialId: z.string()
});

const achievementItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  detail: z.string()
});

const languageItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  proficiency: z.string()
});

const customSectionItemSchema = z.object({
  id: z.string(),
  heading: z.string(),
  subheading: z.string(),
  date: z.string(),
  location: z.string(),
  bullets: z.array(z.string())
});

const customSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  items: z.array(customSectionItemSchema)
});

export const resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  summary: z.string(),
  experience: z.array(experienceItemSchema),
  education: z.array(educationItemSchema),
  skills: z.array(skillGroupSchema),
  projects: z.array(projectItemSchema),
  certifications: z.array(certificationItemSchema),
  achievements: z.array(achievementItemSchema),
  languages: z.array(languageItemSchema),
  customSections: z.array(customSectionSchema),
  meta: z.object({
    template: z.enum(["ats-classic", "modern-professional", "minimal-clean"])
  })
});

export const createResumeSchema = z.object({
  title: z.string().trim().max(120).optional(),
  data: resumeDataSchema.optional()
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(120),
  data: resumeDataSchema
});

function buildResumeTitle(title: string | undefined, data: ResumeData): string {
  const trimmedTitle = title?.trim();

  if (trimmedTitle) {
    return trimmedTitle;
  }

  const fullName = `${data.personalInfo.firstName} ${data.personalInfo.lastName}`.trim();

  if (fullName) {
    return `${fullName}'s Resume`;
  }

  if (data.personalInfo.title.trim()) {
    return `${data.personalInfo.title.trim()} Resume`;
  }

  return "Untitled Resume";
}

function serializeResumeData(data: ResumeData): string {
  return JSON.stringify(data);
}

function deserializeResumeData(data: string): ResumeData {
  return resumeDataSchema.parse(JSON.parse(data));
}

function toSummary(record: {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: record.id,
    title: record.title,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString()
  };
}

function toDocument(record: {
  id: string;
  title: string;
  data: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...toSummary(record),
    data: deserializeResumeData(record.data)
  };
}

export async function listResumesForUser(userId: string) {
  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return resumes.map(toSummary);
}

export async function listResumeDocumentsForUser(userId: string) {
  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      data: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return resumes.map(toDocument);
}

export async function getResumeForUser(resumeId: string, userId: string) {
  const record = await prisma.resume.findFirst({
    where: {
      id: resumeId,
      userId
    },
    select: {
      id: true,
      title: true,
      data: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return record ? toDocument(record) : null;
}

export async function createResumeForUser(userId: string, input: { title?: string; data?: ResumeData }) {
  const data = input.data ?? defaultResumeData;
  const title = buildResumeTitle(input.title, data);

  const record = await prisma.resume.create({
    data: {
      userId,
      title,
      data: serializeResumeData(data)
    },
    select: {
      id: true,
      title: true,
      data: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return toDocument(record);
}

export async function updateResumeForUser(
  resumeId: string,
  userId: string,
  input: { title: string; data: ResumeData }
) {
  const record = await prisma.resume.updateMany({
    where: {
      id: resumeId,
      userId
    },
    data: {
      title: buildResumeTitle(input.title, input.data),
      data: serializeResumeData(input.data)
    }
  });

  if (record.count === 0) {
    return null;
  }

  return getResumeForUser(resumeId, userId);
}

export async function deleteResumeForUser(resumeId: string, userId: string) {
  const result = await prisma.resume.deleteMany({
    where: {
      id: resumeId,
      userId
    }
  });

  return result.count > 0;
}
