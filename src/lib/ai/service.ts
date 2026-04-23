"use client";

import {
  mockExperienceBullets,
  mockProjectDescription,
  mockSummary
} from "@/lib/ai/mock";

interface AIRequest<TPayload> {
  type: "summary" | "experience" | "project";
  payload: TPayload;
}

interface SummaryPayload {
  name: string;
  role: string;
  highlights: string;
}

interface ExperiencePayload {
  role: string;
  notes: string;
}

interface ProjectPayload {
  name: string;
  notes: string;
}

async function callAI<TPayload, TResult>(body: AIRequest<TPayload>): Promise<TResult> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`AI request failed (${response.status})`);
  }

  const data = (await response.json()) as TResult;
  return data;
}

export async function generateSummary(input: SummaryPayload): Promise<string> {
  try {
    const data = await callAI<SummaryPayload, { text: string }>({
      type: "summary",
      payload: input
    });
    return data.text;
  } catch {
    return mockSummary(input.name, input.role, input.highlights);
  }
}

export async function generateExperienceBullets(input: ExperiencePayload): Promise<string[]> {
  try {
    const data = await callAI<ExperiencePayload, { bullets: string[] }>({
      type: "experience",
      payload: input
    });
    return data.bullets.length > 0 ? data.bullets : mockExperienceBullets(input.role, input.notes);
  } catch {
    return mockExperienceBullets(input.role, input.notes);
  }
}

export async function generateProjectDescription(input: ProjectPayload): Promise<string> {
  try {
    const data = await callAI<ProjectPayload, { text: string }>({
      type: "project",
      payload: input
    });
    return data.text;
  } catch {
    return mockProjectDescription(input.name, input.notes);
  }
}
