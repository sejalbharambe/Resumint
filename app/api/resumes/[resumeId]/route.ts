import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  deleteResumeForUser,
  getResumeForUser,
  updateResumeSchema,
  updateResumeForUser
} from "@/lib/resumes/service";

interface RouteContext {
  params: Promise<{
    resumeId: string;
  }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { resumeId } = await context.params;
  const resume = await getResumeForUser(resumeId, user.id);

  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  return NextResponse.json({ resume });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateResumeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid resume payload."
      },
      { status: 400 }
    );
  }

  const { resumeId } = await context.params;
  const resume = await updateResumeForUser(resumeId, user.id, parsed.data);

  if (!resume) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  return NextResponse.json({ resume });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { resumeId } = await context.params;
  const deleted = await deleteResumeForUser(resumeId, user.id);

  if (!deleted) {
    return NextResponse.json({ error: "Resume not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
