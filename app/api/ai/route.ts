import { NextRequest, NextResponse } from "next/server";
import {
  mockExperienceBullets,
  mockProjectDescription,
  mockSummary
} from "@/lib/ai/mock";
import { getSessionUser } from "@/lib/auth/session";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

async function callOpenAI(prompt: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: prompt
    })
  });

  if (!response.ok) {
    throw new Error("OpenAI request failed");
  }

  const json = (await response.json()) as {
    output_text?: string;
  };
  return json.output_text?.trim() ?? "";
}

function toBullets(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 6);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await req.json()) as {
    type: "summary" | "experience" | "project";
    payload: Record<string, string>;
  };

  const type = body.type;
  const payload = body.payload ?? {};

  try {
    if (type === "summary") {
      const prompt = `Write a concise, ATS-friendly professional resume summary in 2-3 sentences.\nName: ${payload.name}\nTarget role: ${payload.role}\nHighlights: ${payload.highlights}\nOnly return plain text.`;
      const text = await callOpenAI(prompt);
      return NextResponse.json({ text: text || mockSummary(payload.name, payload.role, payload.highlights) });
    }

    if (type === "experience") {
      const prompt = `Generate 3-5 impact-focused resume bullets for role: ${payload.role}\nContext notes:\n${payload.notes}\nEach bullet should start with an action verb and include measurable impact when possible. Return bullets separated by new lines only.`;
      const text = await callOpenAI(prompt);
      const bullets = toBullets(text);
      return NextResponse.json({
        bullets: bullets.length ? bullets : mockExperienceBullets(payload.role, payload.notes)
      });
    }

    if (type === "project") {
      const prompt = `Write a strong 1-2 sentence resume project description.\nProject name: ${payload.name}\nRaw notes:\n${payload.notes}\nReturn plain text only.`;
      const text = await callOpenAI(prompt);
      return NextResponse.json({
        text: text || mockProjectDescription(payload.name, payload.notes)
      });
    }

    return NextResponse.json({ error: "Unsupported type" }, { status: 400 });
  } catch {
    if (type === "summary") {
      return NextResponse.json({
        text: mockSummary(payload.name, payload.role, payload.highlights)
      });
    }

    if (type === "experience") {
      return NextResponse.json({
        bullets: mockExperienceBullets(payload.role, payload.notes)
      });
    }

    return NextResponse.json({
      text: mockProjectDescription(payload.name, payload.notes)
    });
  }
}
