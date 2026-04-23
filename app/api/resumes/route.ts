import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  createResumeForUser,
  createResumeSchema,
  listResumesForUser
} from "@/lib/resumes/service";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const resumes = await listResumesForUser(user.id);

  return NextResponse.json({ resumes });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createResumeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid resume payload."
      },
      { status: 400 }
    );
  }

  const resume = await createResumeForUser(user.id, parsed.data);

  return NextResponse.json({ resume }, { status: 201 });
}
